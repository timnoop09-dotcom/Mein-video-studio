import {Config} from '@remotion/cli/config';
import fs from 'fs';
// Use a locally installed Chromium when Remotion can't download its own (e.g. sandboxed CI).
const local = process.env.REMOTION_CHROME ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(local)) Config.setBrowserExecutable(local);
Config.setVideoImageFormat('jpeg');
