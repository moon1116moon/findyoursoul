export async function uploadImageToCloudinary(
  fileOrDataUrl: File | string,
  folder = "soul-chamber"
): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    if (typeof fileOrDataUrl === "string") return fileOrDataUrl;
    throw new Error("尚未設定 Cloudinary 環境變數");
  }

  let payload: File | string = fileOrDataUrl;
  if (fileOrDataUrl instanceof File) {
    payload = await compressFileToDataUrl(fileOrDataUrl, 1280, 0.84);
  }

  const formData = new FormData();
  formData.append("file", payload);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("圖片上傳至 Cloudinary 失敗");
  }

  const data = await res.json();
  return data.secure_url as string;
}

function compressFileToDataUrl(
  file: File,
  maxDim: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = String(e.target?.result || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
export function getCloudinaryUrl(publicId: string, width?: number): string {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return publicId;
  if (publicId.startsWith("http://") || publicId.startsWith("https://")) {
    return publicId;
  }
  const transforms = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto";
  const cleanId = publicId.replace(/^\/+/, "");
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${cleanId}`;
}