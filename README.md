# Sip & Blink: Break Reminder

A simple break reminder for coders. Every 45 minutes it tells you to drink water and rest your eyes.

The default message is in Hinglish: **"Paani pee lo aur aankhon ko aaram do."** (Drink some water and rest your eyes.) You can change it to any text in Settings.

## Features

- Reminder notification every 45 minutes
- Live countdown in the status bar; click it to pause or resume
- Missed the notification? The status bar shows **Break time!** until you respond; click it to see the reminder again
- **Break le liya** (break taken) restarts the timer, **5 min baad** snoozes it for 5 minutes
- The timer restarts after your computer wakes from sleep
- No account and no data collection

## Commands

Open the Command Palette (`Ctrl+Shift+P`) and type `Sip & Blink`:

- `Sip & Blink: Pause / Resume Timer`
- `Sip & Blink: Restart Timer`
- `Sip & Blink: Show Reminder Now`

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `eyeCare.intervalMinutes` | `45` | Minutes between reminders |
| `eyeCare.message` | `Paani pee lo aur aankhon ko aaram do.` | Reminder text |

## Good to know

Each open VS Code window runs its own timer.
