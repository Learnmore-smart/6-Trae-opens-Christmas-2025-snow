import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as handpose from '@tensorflow-models/handpose';
import '@tensorflow/tfjs-backend-webgl';
import { Camera } from 'lucide-react';

interface HandTrackerProps {
  onHandMove: (x: number, y: number) => void;
  onHandAction: (isOpen: boolean) => void;
}

export const HandTracker: React.FC<HandTrackerProps> = ({ onHandMove, onHandAction }) => {
  const webcamRef = useRef<Webcam>(null);
  const [model, setModel] = useState<handpose.HandPose | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadModel = async () => {
      setLoading(true);
      try {
        const loadedModel = await handpose.load();
        setModel(loadedModel);
        console.log("Handpose model loaded.");
      } catch (err) {
        console.error("Failed to load handpose model", err);
      }
      setLoading(false);
    };

    if (isEnabled && !model) {
      loadModel();
    }
  }, [isEnabled]);

  useEffect(() => {
    let animationFrameId: number;

    const detect = async () => {
      if (
        typeof webcamRef.current !== "undefined" &&
        webcamRef.current !== null &&
        webcamRef.current.video &&
        webcamRef.current.video.readyState === 4 &&
        model
      ) {
        const video = webcamRef.current.video;
        const predictions = await model.estimateHands(video);

        if (predictions.length > 0) {
          const hand = predictions[0];
          const landmarks = hand.landmarks;

          // 1. Hand Position (Palm Base)
          // landmarks[0] is wrist/palm base
          // Normalize x,y from video dims (usually 640x480) to -1 to 1
          const palmX = landmarks[0][0];
          const palmY = landmarks[0][1];

          const normalizedX = (palmX / video.videoWidth) * 2 - 1;
          const normalizedY = (palmY / video.videoHeight) * 2 - 1;

          // Invert X because webcam is mirrored usually
          onHandMove(-normalizedX * 2, -normalizedY * 2);

          // 2. Open/Close Detection
          // Simple heuristic: distance between wrist (0) and middle finger tip (12)
          // compared to distance between wrist (0) and middle finger mcp (9)
          const wrist = landmarks[0];
          const middleTip = landmarks[12];
          const middleBase = landmarks[9];

          const distTip = Math.sqrt(
            Math.pow(middleTip[0] - wrist[0], 2) +
            Math.pow(middleTip[1] - wrist[1], 2)
          );
          const distBase = Math.sqrt(
            Math.pow(middleBase[0] - wrist[0], 2) +
            Math.pow(middleBase[1] - wrist[1], 2)
          );

          // If tip is significantly further than base, hand is open.
          // If curled, distance is similar or less ratio.
          const isOpen = distTip > distBase * 1.5;
          onHandAction(isOpen);
        }
      }
      animationFrameId = requestAnimationFrame(detect);
    };

    if (isEnabled && model) {
      detect();
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isEnabled, model, onHandMove, onHandAction]);

  return (
    <div style={{
      position: 'absolute',
      top: '16px',
      right: '16px',
      zIndex: 50,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '8px'
    }}>
      <button
        onClick={() => setIsEnabled(!isEnabled)}
        style={{
          padding: '8px 16px',
          borderRadius: '24px',
          background: isEnabled
            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.4), rgba(236, 72, 153, 0.4))'
            : 'linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(147, 51, 234, 0.3))',
          border: isEnabled ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(255, 255, 255, 0.3)',
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backdropFilter: 'blur(16px)',
          boxShadow: isEnabled ? '0 4px 15px rgba(239, 68, 68, 0.3)' : '0 4px 15px rgba(59, 130, 246, 0.2)',
          transition: 'all 0.2s ease',
          fontSize: '14px',
          fontWeight: 500
        }}
        title="开启手势控制"
      >
        <Camera size={18} />
        <span style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '0.5px' }}>
            {isEnabled ? '🎥 关闭' : '🖐️ 手势'}
        </span>
      </button>

      {loading && (
        <div style={{
          color: 'white',
          fontSize: '12px',
          fontWeight: 500,
          backdropFilter: 'blur(16px)',
          background: 'rgba(0, 0, 0, 0.4)',
          padding: '6px 12px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          ⏳ 加载中...
        </div>
      )}

      {isEnabled && (
        <div style={{
          position: 'relative',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          width: '160px',
          backdropFilter: 'blur(16px)',
          background: 'rgba(0, 0, 0, 0.4)'
        }}>
            <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{
                    width: 320,
                    height: 240,
                    facingMode: "user"
                }}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '16px' }}
            />
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '100%',
              textAlign: 'center',
              fontSize: '9px',
              color: 'rgba(255, 255, 255, 0.95)',
              background: 'linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent)',
              backdropFilter: 'blur(4px)',
              padding: '6px',
              lineHeight: 1.4
            }}>
                <span style={{ display: 'block' }}>🖐 张开 = 爆炸</span>
                <span style={{ display: 'block' }}>✊ 握紧 = 聚合</span>
                <span style={{ display: 'block' }}>↔ 移动 = 旋转</span>
            </div>
        </div>
      )}
    </div>
  );
};