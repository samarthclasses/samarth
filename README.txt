SAMARTH CLASSES WEBSITE — GALLERY DATA VERSION
===============================================

FILES
-----
index.html       Main website. You normally do not need to edit this for gallery updates.
gallery-data.js  The list of photos/videos shown in the gallery. Edit this when adding/removing media.
assets/photos/   Store JPG, JPEG, PNG or WEBP photos here.
assets/videos/   Store MP4 videos here.

HOW TO ADD A PHOTO
------------------
1. Copy the photo into assets/photos/. Example: assets/photos/classroom-02.jpg
2. Open gallery-data.js in Notepad or another text editor.
3. Add a new photo object inside the [ ... ] list, before the final ];

Example (replace the filename and wording):
  { type: "photo", src: "assets/photos/classroom-02.jpg", title: "Classroom Activity", description: "Students learning together", alt: "Classroom activity at SAMARTH CLASSES", icon: "🏫" },

HOW TO ADD A VIDEO
------------------
1. Copy the MP4 file into assets/videos/. Example: assets/videos/science-demo.mp4
2. Add this object to gallery-data.js before the final ];
  { type: "video", src: "assets/videos/science-demo.mp4", poster: "assets/photos/classroom-01.jpg", title: "Science Demonstration", description: "A classroom experiment", icon: "▶" },

HOW TO REMOVE A MEDIA ITEM
--------------------------
Delete its complete { ... } entry from gallery-data.js. Do not delete the comma after the previous entry unless it is the last item.

IMPORTANT NOTES
---------------
- This is a static GitHub Pages website. A browser cannot automatically read/list every file in a folder. Therefore, adding a media file requires one matching entry in gallery-data.js.
- File and folder names are case-sensitive on GitHub. Make sure spelling and extension match exactly.
- Keep paths relative, beginning with assets/, not /assets/.
- To publish, upload/commit index.html, gallery-data.js and the complete assets folder to the repository root.
- To test locally, keep all these files/folders together and open index.html. If your browser blocks local video playback, test using a local server or after publishing to GitHub Pages.
- Use MP4 videos encoded with H.264 video and AAC audio for broad browser compatibility.
