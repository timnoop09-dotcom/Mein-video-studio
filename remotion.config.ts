import {Config} from '@remotion/cli/config';
import fs from 'fs';

// Vorinstalliertes Chromium verwenden (kein Download nötig), WebGL per Software (SwiftShader/ANGLE)
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-linux/headless_shell';
const alt = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const exe = [shell, alt].find((p) => fs.existsSync(p));
if (exe) Config.setBrowserExecutable(exe);
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(4);
Config.setCodec('h264');
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
