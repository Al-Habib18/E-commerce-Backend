/** @format */

import { cloudinary } from "../config/cloudinary";

// import { v2 as cloudinary } from "cloudinary";

const uploadToCloudinary = (
    buffer: Buffer,
    filename: string,
): Promise<{ url: string; publicId: string }> => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "products",
                public_id: `${Date.now()}-${filename.replace(/\.[^/.]+$/, "")}`,
                timeout: 60000,
                quality: "auto",
                fetch_format: "auto",
            },
            (error, result) => {
                if (error || !result)
                    return reject(
                        error ?? new Error("Cloudinary upload failed"),
                    );
                resolve({ url: result.secure_url, publicId: result.public_id });
            },
        );
        stream.end(buffer);
    });
};

export default uploadToCloudinary;
