export const rotateImage = (imageUrl: string, degrees: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const canvasContext = canvas.getContext('2d');
            if (!canvasContext) return reject(imageUrl);

            const { width, height } = img;
            const radians = (degrees * Math.PI) / 180;

            canvas.width =
                Math.abs(Math.cos(radians) * width) + Math.abs(Math.sin(radians) * height);
            canvas.height =
                Math.abs(Math.sin(radians) * width) + Math.abs(Math.cos(radians) * height);

            canvasContext.translate(canvas.width / 2, canvas.height / 2);

            canvasContext.rotate(radians);

            canvasContext.drawImage(img, -width / 2, -height / 2, width, height);

            canvas.toBlob((blob) => {
                if (blob) {
                    const rotatedImageURL = URL.createObjectURL(blob);
                    resolve(rotatedImageURL);
                }
            }, 'image/jpeg');
        };

        img.onerror = () => {
            reject(new Error('Failed to load the image.'));
        };
        img.src = imageUrl;
    });
};
