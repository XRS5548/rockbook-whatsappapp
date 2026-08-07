import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    
    // 1. FIX: Check if file exists and is actually a File object (not a string)
    if (!file || typeof file === "string" || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "No file uploaded or invalid file format" },
        { status: 400 }
      );
    }

    // Validate file size (max 4.5MB recommended for Vercel Serverless, but keeping 10MB logic)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size too large. Maximum 10MB allowed." },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 2. FIX: Dynamically determine resource_type
    // PDFs, Docs, and TXTs MUST be uploaded as "raw" in Cloudinary
    const isDocument = file.name.match(/\.(pdf|doc|docx|txt)$/i);
    const resourceType = isDocument ? "raw" : "auto";
    
    // Only pass allowed_formats for images/videos. 'raw' doesn't support it.
    const uploadOptions: any = {
      folder: "whatsapp-media",
      resource_type: resourceType,
    };

    if (!isDocument) {
      uploadOptions.allowed_formats = ["jpg", "png", "gif", "webp", "mp4"];
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(buffer);
    });

    const resultData = result as any;

    return NextResponse.json({
      success: true,
      url: resultData.secure_url,
      publicId: resultData.public_id,
      filename: file.name,
      size: file.size,
      type: file.type,
      format: resultData.format, // Note: 'raw' files might not return a format property
      width: resultData.width,
      height: resultData.height,
    });
    
  } catch (error: any) {
    console.error("Upload error:", error);
    
    if (error?.error?.message) {
      return NextResponse.json(
        { error: error.error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload file" },
      { status: 500 }
    );
  }
}