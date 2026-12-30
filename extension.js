const vscode = require('vscode');

const MINUTE = 60 * 1000;
const SNOOZE_MINUTES = 5;
// Do tick ke beech itna gap aaye to matlab laptop sleep mein tha.
const SLEEP_GAP = 2 * MINUTE;

function activate(context) {
  let dueAt = 0;          // agla reminder kis time par aayega
  let pausedLeft = null;  // pause ke waqt bacha hua time (null = timer chal raha hai)
  let breakDue = false;   // reminder aa chuka hai, par abhi jawab nahi mila
  let lastTick = Date.now();

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);

  const settings = () => vscode.workspace.getConfiguration('eyeCare');

  function intervalMs() {
    const minutes = Number(settings().get('intervalMinutes'));
    const valid = Number.isFinite(minutes) && minutes > 0;
    return (valid ? Math.min(Math.max(minutes, 1), 480) : 45) * MINUTE;
  }

  function startTimer(ms = intervalMs()) {
    pausedLeft = null;
    breakDue = false;
    dueAt = Date.now() + ms;
    render();
  }

  // Naya time set karo, lekin timer paused hai to paused hi rehne do.
  function setTimeLeft(ms) {
    if (pausedLeft === null) return startTimer(ms);
    pausedLeft = ms;
    render();
  }

  function render() {
    // Notification apne aap chhup jaata hai, isliye jawab milne tak status bar mein dikhao.
    statusBar.command = breakDue ? 'eyeCare.showNow' : 'eyeCare.toggle';
    statusBar.backgroundColor = breakDue
      ? new vscode.ThemeColor('statusBarItem.warningBackground')
      : undefined;
    if (breakDue) {
      statusBar.text = '$(bell) Break time!';
      statusBar.tooltip = 'Break baaki hai. Reminder dekhne ke liye click karo.';
      return;
    }

    const paused = pausedLeft !== null;
    const left = Math.max(0, paused ? pausedLeft : dueAt - Date.now());
    const totalSeconds = Math.ceil(left / 1000);
    const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const ss = String(totalSeconds % 60).padStart(2, '0');
    statusBar.text = `${paused ? '$(debug-pause)' : '$(eye)'} ${mm}:${ss}`;
    statusBar.tooltip = paused
      ? 'Timer ruka hua hai. Chalu karne ke liye click karo.'
      : 'Agle break tak ka time. Rokne ke liye click karo.';
  }

  async function showReminder() {
    const snooze = `${SNOOZE_MINUTES} min baad`;
    const message = settings().get('message') || 'Paani pee lo aur aankhon ko aaram do.';
    const choice = await vscode.window.showInformationMessage(message, 'Break le liya', snooze);
    if (choice === 'Break le liya') setTimeLeft(intervalMs());
    if (choice === snooze) setTimeLeft(SNOOZE_MINUTES * MINUTE);
  }

  function tick() {
    const now = Date.now();
    const wasAsleep = now - lastTick > SLEEP_GAP;
    lastTick = now;

    if (pausedLeft !== null) return;
    if (wasAsleep) return startTimer(); // sleep bhi break hi tha
    if (now >= dueAt) {
      startTimer(); // jawab na mile tab bhi agla reminder aaye
      breakDue = true;
      render();
      showReminder();
      return;
    }
    render();
  }

  function toggle() {
    if (pausedLeft === null) {
      pausedLeft = Math.max(0, dueAt - Date.now());
      breakDue = false;
      render();
    } else {
      startTimer(pausedLeft);
    }
  }

  startTimer();
  statusBar.show();
  const ticker = setInterval(tick, 1000);

  context.subscriptions.push(
    statusBar,
    { dispose: () => clearInterval(ticker) },
    vscode.commands.registerCommand('eyeCare.toggle', toggle),
    vscode.commands.registerCommand('eyeCare.reset', () => startTimer()),
    vscode.commands.registerCommand('eyeCare.showNow', showReminder),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration('eyeCare.intervalMinutes')) return;
      setTimeLeft(intervalMs());
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
