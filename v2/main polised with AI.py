import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


WEB_ROOT = Path(__file__).resolve().parent / "matrix_calculator"
DEFAULT_PORT = 8765


def get_port() -> int:
    port_value = os.environ.get("MATRIX_CALC_PORT", str(DEFAULT_PORT))
    try:
        port = int(port_value)
    except ValueError as exc:
        raise SystemExit("MATRIX_CALC_PORT must be a number between 1 and 65535.") from exc

    if not 1 <= port <= 65535:
        raise SystemExit("MATRIX_CALC_PORT must be a number between 1 and 65535.")
    return port


def main() -> None:
    if not WEB_ROOT.is_dir():
        raise SystemExit(f"Web app files were not found: {WEB_ROOT}")

    port = get_port()
    handler = partial(SimpleHTTPRequestHandler, directory=str(WEB_ROOT))

    try:
        with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
            print(f"Matrix calculator is running at http://127.0.0.1:{port}")
            print("Press Ctrl+C to stop the server.")
            server.serve_forever()
    except OSError as exc:
        raise SystemExit(f"Could not start the web server on port {port}: {exc}") from exc
    except KeyboardInterrupt:
        print("\nMatrix calculator server stopped.")


if __name__ == "__main__":
    main()
