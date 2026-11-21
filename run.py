import os
import uvicorn

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "127.0.0.1")
    print(f"==================================================")
    print(f"       CLINIX AI Medical Assistant Starting       ")
    print(f"       Access the web app at: http://{host}:{port} ")
    print(f"==================================================")
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
