import os
import time
import requests
import re
from dotenv import load_dotenv
from playwright.sync_api import sync_playwright, TimeoutError

load_dotenv()

ROUTER_URL = os.getenv("ROUTER_URL")
ROUTER_USER = os.getenv("ROUTER_USER")
ROUTER_PASS = os.getenv("ROUTER_PASS")
API_URL = os.getenv("API_URL")
POLL_INTERVAL = int(os.getenv("POLL_INTERVAL_SECONDS", 60))

def parse_rx_tx_bytes(text):
    """
    Parses strings in the format 'RxBytes/TxBytes' (e.g. '255493831161/497541714073')
    Returns a tuple (rx_bytes, tx_bytes)
    """
    if not text or "/" not in text:
        return 0, 0
    try:
        parts = text.split("/")
        return int(parts[0].strip()), int(parts[1].strip())
    except:
        return 0, 0

def scrape_router_data():
    print(f"[*] A iniciar navegador invisível para ir a {ROUTER_URL}...")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        
        try:
            # 1. Login
            page.goto(ROUTER_URL)
            page.wait_for_load_state("networkidle")
            
            page.locator('input[type="text"], input[name="Username"], input[id="Username"]').first.fill(ROUTER_USER)
            page.locator('input[type="password"]').first.fill(ROUTER_PASS)
            page.locator('button, input[type="submit"], input[type="button"]').filter(has_text=re.compile(r"login|entrar", re.IGNORECASE)).first.click()
            
            page.wait_for_load_state("networkidle")
            time.sleep(2)
            
            # 2. Ir para "Local Network"
            page.locator("text='Local Network'").first.click()
            time.sleep(3)
            
            # 3. Expandir WLAN Status para forçar o router a ir buscar os dados de Wi-Fi
            try:
                # No HTML fornecido, a barra chama-se "WLAN Status" com id "WLANStatusBar"
                wlan_bar = page.locator('#WLANStatusBar')
                if wlan_bar.count() > 0:
                    wlan_bar.click()
                    time.sleep(3) # Espera que o router faça o pedido AJAX (dataTransfer) e popule as tabelas
            except Exception as e:
                print("[-] Aviso ao expandir WLAN Status:", e)

            # 4. Extrair e Somar Dados
            total_download = 0
            total_upload = 0
            
            # 4.1 Dados das portas LAN (id="InBytes:X")
            lan_elements = page.locator("span[id^='InBytes:']").all()
            for el in lan_elements:
                rx, tx = parse_rx_tx_bytes(el.inner_text())
                total_download += rx
                total_upload += tx
                
            # 4.2 Dados das redes WLAN (id="TotalBytesCount:X")
            wlan_elements = page.locator("span[id^='TotalBytesCount:']").all()
            for el in wlan_elements:
                rx, tx = parse_rx_tx_bytes(el.inner_text())
                total_download += rx
                total_upload += tx
                
            print(f"[+] Extração completa! Down: {total_download} B | Up: {total_upload} B")
            browser.close()
            
            return {"downloadBytes": total_download, "uploadBytes": total_upload}

        except Exception as e:
            print(f"[-] Erro durante a navegação Playwright: {e}")
            browser.close()
            return None

def send_to_api(download_bytes, upload_bytes):
    print(f"[*] A enviar para a API: Down={download_bytes}B, Up={upload_bytes}B")
    payload = {"downloadBytes": download_bytes, "uploadBytes": upload_bytes}
    try:
        response = requests.post(API_URL, json=payload, timeout=5)
        if response.status_code == 200:
            print("[+] Dados guardados com sucesso!")
        else:
            print(f"[-] Erro da API: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"[-] Falha ao contactar a API: {e}")

def main():
    print("=== Scraper de Tráfego do Router Iniciado ===")
    while True:
        try:
            data = scrape_router_data()
            if data:
                send_to_api(data["downloadBytes"], data["uploadBytes"])
            else:
                print("[-] Lógica de scraping não encontrou dados nesta tentativa.")
        except Exception as e:
            print(f"[-] Ocorreu um erro fatal no ciclo: {e}")
        
        print(f"[*] A aguardar {POLL_INTERVAL} segundos...")
        time.sleep(POLL_INTERVAL)

if __name__ == "__main__":
    main()
