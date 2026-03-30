import requests
import time

for i in range(10):
    start = time.time()
    try:
        token = requests.post("http://localhost:3000/solve", json={
            "domain": "https://recaptcha-demo.appspot.com/recaptcha-v3-request-scores.php",
            "siteKey": "6LdKlZEpAAAAAAOQjzC2v_d36tWxCl6dWsozdSy9",
            "action": "examples/v3scores"
        }, timeout=120).json().get("token", "")

        r = requests.get(
            f"https://recaptcha-demo.appspot.com/recaptcha-v3-verify.php?action=examples/v3scores&token={token}",
            timeout=15
        ).json()

        print(f"[{i+1}/10] score: {r.get('score', '?')} - {time.time()-start:.1f}s")
    except Exception as e:
        print(f"[{i+1}/10] error: {e}")
