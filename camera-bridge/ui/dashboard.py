import tkinter as tk
from tkinter import ttk
from typing import Callable


class BridgeDashboard:
    """Thread-safe Tkinter status window for the Windows Camera Bridge."""

    def __init__(self, get_status_fn: Callable[[], dict], on_stop: Callable[[], None]):
        self.get_status_fn = get_status_fn
        self.on_stop = on_stop

        self.root = tk.Tk()
        self.root.title("WedSnap Camera Bridge")
        self.root.geometry("640x680")
        self.root.configure(bg="#F8F4ED")
        self.root.protocol("WM_DELETE_WINDOW", self._handle_close)

        self._build_ui()
        self._schedule_refresh()

    def _build_ui(self) -> None:
        header = tk.Frame(self.root, bg="#F8F4ED", pady=12, padx=16)
        header.pack(fill="x")
        tk.Label(
            header,
            text="WedSnap Camera Bridge",
            font=("Georgia", 18, "bold"),
            bg="#F8F4ED",
            fg="#292621",
        ).pack(side="left")

        tk.Button(
            header,
            text="Stop & Exit",
            command=self._handle_close,
            bg="#C8753D",
            fg="#FFFFFF",
            relief="flat",
            padx=12,
            pady=4,
        ).pack(side="right")

        # Status frames
        self.api_label = self._make_section("Backend API")
        self.adb_label = self._make_section("Android USB (ADB)")
        self.dslr_label = self._make_section("DSLR Watched Folder")
        self.stats_label = self._make_section("Upload Queue")

        # Jobs table
        table_frame = tk.LabelFrame(
            self.root,
            text=" Recent Upload Jobs ",
            bg="#F8F4ED",
            fg="#292621",
            font=("Segoe UI", 10, "bold"),
            padx=8,
            pady=8,
        )
        table_frame.pack(fill="both", expand=True, padx=16, pady=8)

        cols = ("filename", "source", "status", "attempts")
        self.tree = ttk.Treeview(table_frame, columns=cols, show="headings", height=10)
        for col, width in [("filename", 240), ("source", 80), ("status", 110), ("attempts", 70)]:
            self.tree.heading(col, text=col.capitalize())
            self.tree.column(col, width=width)
        self.tree.pack(fill="both", expand=True)

    def _make_section(self, title: str) -> tk.Label:
        frame = tk.LabelFrame(
            self.root,
            text=f" {title} ",
            bg="#FFFFFF",
            fg="#292621",
            font=("Segoe UI", 9, "bold"),
            padx=12,
            pady=8,
        )
        frame.pack(fill="x", padx=16, pady=4)
        lbl = tk.Label(frame, text="Initializing...", bg="#FFFFFF", fg="#777168", anchor="w", justify="left")
        lbl.pack(fill="x")
        return lbl

    def _schedule_refresh(self) -> None:
        self._refresh()
        self.root.after(3000, self._schedule_refresh)

    def _refresh(self) -> None:
        try:
            data = self.get_status_fn()
            worker = data["worker"]
            adb = data["adb"]
            folder = data["folder"]
            jobs = data["jobs"]

            api_status = "Connected" if worker.get("api_connected") else "Waiting / Idle"
            err = f" | Last error: {worker['last_error']}" if worker.get("last_error") else ""
            self.api_label.config(text=f"Status: {api_status}{err}")

            adb_conn = f"Connected ({adb['device_id']})" if adb.get("device_connected") else adb.get("device_status", "disconnected")
            self.adb_label.config(text=f"Device: {adb_conn} | Pulled: {adb.get('photos_pulled', 0)}")

            self.dslr_label.config(
                text=f"Folder: {folder.get('watched_folder')} | Detected: {folder.get('files_detected', 0)}"
            )

            self.stats_label.config(
                text=f"Pending: {worker.get('pending', 0)} | Completed: {worker.get('completed', 0)} | Failed: {worker.get('failed', 0)}"
            )

            for row in self.tree.get_children():
                self.tree.delete(row)
            for j in jobs[:20]:
                self.tree.insert(
                    "",
                    "end",
                    values=(j["original_filename"], j["source"], j["status"], j["attempts"]),
                )
        except Exception:
            pass

    def _handle_close(self) -> None:
        self.on_stop()
        self.root.destroy()

    def run(self) -> None:
        self.root.mainloop()
