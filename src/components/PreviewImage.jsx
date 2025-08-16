import React, { useState, useEffect } from "react";

export default function PreviewImage({ src }) {
  const [imgSize, setImgSize] = useState({ width: "auto", height: "auto" });

  useEffect(() => {
    if (!src) return;

    const img = new Image();
    img.onload = () => {
      // Limit max size so it fits the screen but keeps original ratio
      const maxWidth = 500; // you can change
      const maxHeight = 500;

      let width = img.naturalWidth;
      let height = img.naturalHeight;

      if (width > maxWidth || height > maxHeight) {
        const widthRatio = maxWidth / width;
        const heightRatio = maxHeight / height;
        const scale = Math.min(widthRatio, heightRatio);
        width = width * scale;
        height = height * scale;
      }

      setImgSize({ width, height });
    };
    img.src = src;
  }, [src]);

  if (!src) return null;

  return (
    <div
      style={{
        display: "inline-block",
        border: "2px solid #ddd",
        padding: "5px",
        background: "#fff",
      }}
    >
      <img
        src={src}
        alt="preview"
        style={{
          width: imgSize.width,
          height: imgSize.height,
          objectFit: "contain",
        }}
      />
    </div>
  );
}
