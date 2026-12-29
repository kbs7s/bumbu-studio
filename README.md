# دليل إعدادات Bambu Studio التفاعلي

محاكاة تعليمية لواجهة إعدادات Bambu Studio لطابعة P2S، مع شرح بالعربية والإنكليزية لكل خيار وزر (481 شرحاً).

An interactive learning replica of the Bambu Studio settings for the P2S, with Arabic and English explanations for all 481 options and buttons.

**الموقع / Live site:** https://kbs7s.github.io/bumbu-studio/

**قراءة ملفات 3MF:** افتح ملف Bambu Studio أو أفلته في الصفحة لترى إعداداته وما يختلف عن القالب الأصلي. الملف يُقرأ داخل المتصفح ولا يُرفع.

**3MF reader:** open or drop a Bambu Studio file to see its settings and what differs from the original preset. The file is read in the browser and never uploaded. It does not slice.

يمكن أيضاً تنزيل `index.html` وفتحه مباشرة بلا إنترنت. / You can also download `index.html` and open it offline.

## Build

`index.html` is generated from `src/`. It needs Python with Pillow, and Bambu Studio installed in its default Windows folder (presets, icons and illustrations are read from there).

```
cd src
python build.py
```

## Attribution

مشروع غير رسمي ولا علاقة له بشركة Bambu Lab. / Unofficial project, not affiliated with or endorsed by Bambu Lab.

Preset values, icons and illustrations come from [Bambu Studio](https://github.com/bambulab/BambuStudio) 2.9.2.65 by Bambu Lab, licensed under [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html). This project is shared under the same licence.
