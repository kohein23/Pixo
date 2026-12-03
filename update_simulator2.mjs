import fs from 'fs';

let content = fs.readFileSync('src/components/PixooSimulator.tsx', 'utf8');

const emoDrawLogic = `      } else if (currentState.mode === 'emo') {
        const emotion = currentState.emoEmotion || 'idle';
        offCtx.fillStyle = currentState.color || '#34C759';
        
        const centerX = logicalW / 2;
        const centerY = logicalH / 2;
        const time = Date.now();
        
        // Blink logic
        const isBlinking = (time % 4000) < 150; 
        
        let eyeWidth = 14;
        let eyeHeight = 22;
        let eyeSpacing = 28;
        let leftEyeY = centerY;
        let rightEyeY = centerY;
        let leftEyeX = centerX - eyeSpacing / 2;
        let rightEyeX = centerX + eyeSpacing / 2;
        
        // Modify shape based on emotion
        if (emotion === 'happy') {
            offCtx.lineWidth = 4;
            offCtx.strokeStyle = currentState.color || '#34C759';
            offCtx.beginPath();
            offCtx.arc(leftEyeX, centerY + 5, 8, Math.PI, 0);
            offCtx.stroke();
            offCtx.beginPath();
            offCtx.arc(rightEyeX, centerY + 5, 8, Math.PI, 0);
            offCtx.stroke();
            eyeHeight = 0; 
        } else if (emotion === 'sad') {
            leftEyeY = centerY + 4;
            rightEyeY = centerY + 4;
            eyeHeight = 16;
        } else if (emotion === 'surprised') {
            eyeWidth = 18;
            eyeHeight = 24;
            leftEyeY = centerY - 4;
            rightEyeY = centerY - 4;
        } else if (emotion === 'sleepy') {
            eyeHeight = 4;
            leftEyeY = centerY + 8;
            rightEyeY = centerY + 8;
        } else if (emotion === 'curious') {
            eyeWidth = 14;
            eyeHeight = 22;
            rightEyeY = centerY - 6;
            offCtx.fillRect(rightEyeX - 10, rightEyeY - 14, 20, 28);
        } else if (emotion === 'thinking') {
            leftEyeY = centerY - 6;
            leftEyeX = centerX - eyeSpacing/2 - 4;
            rightEyeY = centerY - 6;
            rightEyeX = centerX + eyeSpacing/2 - 4;
        } else if (emotion === 'talking') {
            const bounce = Math.sin(time / 100) * 3;
            leftEyeY = centerY + bounce;
            rightEyeY = centerY + bounce;
        }
        
        if (eyeHeight > 0 && emotion !== 'happy') {
            if (isBlinking && emotion !== 'sleepy' && emotion !== 'surprised') {
               eyeHeight = 2;
            }
            offCtx.fillRect(leftEyeX - eyeWidth/2, leftEyeY - eyeHeight/2, eyeWidth, eyeHeight);
            if (emotion !== 'curious') { 
               offCtx.fillRect(rightEyeX - eyeWidth/2, rightEyeY - eyeHeight/2, eyeWidth, eyeHeight);
            }
        }
        
        // EMO cheek blushes
        if (emotion === 'happy' || emotion === 'shy') {
            offCtx.fillStyle = 'rgba(255, 100, 100, 0.5)';
            offCtx.fillRect(leftEyeX - 12, centerY + 10, 8, 4);
            offCtx.fillRect(rightEyeX + 4, centerY + 10, 8, 4);
        }
`;

// use regex to match exactly where offCtx.restore(); is
content = content.replace(
  /(\s+offCtx\.restore\(\);)/,
  emoDrawLogic + "$1"
);

fs.writeFileSync('src/components/PixooSimulator.tsx', content);
