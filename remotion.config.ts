import {Config} from '@remotion/cli/config';

// Use a locally installed Chromium if available (sandboxed / offline machines).
const local = process.env.REMOTION_CHROME ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
import fs from 'fs';
if (fs.existsSync(local)) {
  Config.setBrowserExecutable(local);
}
Config.setChromiumOpenGlRenderer('swangle');
