import sys


_RESET = "\033[0m"
_BOLD = "\033[1m"
_CYAN = "\033[36m"
_GREEN = "\033[32m"
_DIM = "\033[2m"


def print_startup_banner() -> None:
    banner = f"""
  ╭─────────────────────────────────────────────────────────────────────────────╮
  │  {_BOLD}ARXATEC-LAWYER-ASSISTANT{_RESET}                                                   │
  │  {_DIM}v0.0.1{_RESET}                                                                     │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Server                {_CYAN}http://127.0.0.1:8000{_RESET}                                │
  │  Docs                  {_CYAN}http://127.0.0.1:8000/docs{_RESET}                           │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Start server          {_CYAN}poetry run uvicorn app.main:app --reload{_RESET}             │
  │  Lint                  {_CYAN}poetry run ruff check app --fix{_RESET}                      │
  │  Type check            {_CYAN}poetry run mypy app{_RESET}                                  │
  │  Format                {_CYAN}poetry run ruff format app{_RESET}                           │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  Migrate               {_CYAN}poetry run alembic upgrade head{_RESET}                      │
  │  Migrate down          {_CYAN}poetry run alembic downgrade -1{_RESET}                      │
  │  Reset db              {_CYAN}poetry run alembic downgrade base --sql{_RESET}              │
  │  Create revision       {_CYAN}poetry run alembic revision --autogenerate -m "msg"{_RESET}  │
  ├─────────────────────────────────────────────────────────────────────────────┤
  │  {_BOLD}Press CTRL+C to stop{_RESET}                                                       │
  ╰─────────────────────────────────────────────────────────────────────────────╯"""
    print(banner, file=sys.stdout, flush=True)
