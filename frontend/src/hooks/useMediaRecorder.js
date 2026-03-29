import { useRef, useState } from 'react';

export const useMediaRecorder = () => {
  const recorderRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = (stream, onComplete) => {
    const chunks = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm',
    });

    recorder.ondataavailable = (event) => {
      if (event.data.size) {
        chunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      onComplete?.(blob);
    };

    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setIsRecording(false);
  };

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
};
