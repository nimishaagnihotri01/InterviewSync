import {
  AlertCircle,
  Mic,
  MicOff,
  MonitorUp,
  Square,
  Video,
  VideoOff,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useMediaRecorder } from '../../hooks/useMediaRecorder';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const rtcConfig = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const VideoSurface = ({
  stream,
  muted = false,
  mirrored = false,
  className,
  fallbackLabel,
}) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream ?? null;
    }
  }, [stream]);

  if (!stream) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-900 px-6 text-center text-sm text-slate-300 ${className}`}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      muted={muted}
      playsInline
      className={`${className} bg-slate-900 object-cover ${mirrored ? 'scale-x-[-1]' : ''}`}
    />
  );
};

const ParticipantBadge = ({ title, subtitle }) => (
  <div className="absolute left-4 top-4 rounded-2xl bg-slate-950/70 px-3 py-2 text-white backdrop-blur">
    <p className="text-sm font-semibold">{title}</p>
    <p className="text-xs text-slate-300">{subtitle}</p>
  </div>
);

export const VideoPanel = ({ socket, roomId, onRecordingReady }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState([]);
  const [participantDirectory, setParticipantDirectory] = useState({});
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [mediaReady, setMediaReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connecting to meeting...');

  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map());
  const remoteMapRef = useRef(new Map());
  const { isRecording, startRecording, stopRecording } = useMediaRecorder();

  const syncRemoteState = useCallback(() => {
    setRemoteStreams(
      [...remoteMapRef.current.entries()].map(([socketId, stream]) => ({
        socketId,
        stream,
      })),
    );
  }, []);

  const getParticipantMeta = useCallback(
    (socketId) =>
      participantDirectory[socketId] ?? {
        name: `Participant ${socketId.slice(0, 4)}`,
        role: 'Guest',
      },
    [participantDirectory],
  );

  const syncTracksToPeers = useCallback(async () => {
    if (!localStreamRef.current) {
      return;
    }

    await Promise.all(
      [...peersRef.current.entries()].map(async ([targetSocketId, connection]) => {
        localStreamRef.current.getTracks().forEach((track) => {
          const sender = connection
            .getSenders()
            .find((candidate) => candidate.track?.kind === track.kind);

          if (sender) {
            sender.replaceTrack(track);
            return;
          }

          connection.addTrack(track, localStreamRef.current);
        });

        if (connection.signalingState === 'stable') {
          const offer = await connection.createOffer();
          await connection.setLocalDescription(offer);
          socket?.emit('webrtc:offer', {
            targetSocketId,
            sdp: offer,
          });
        }
      }),
    );
  }, [socket]);

  const requestLocalMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = stream;
      setLocalStream(stream);
      setMicEnabled(stream.getAudioTracks()[0]?.enabled ?? false);
      setCameraEnabled(stream.getVideoTracks()[0]?.enabled ?? false);
      setMediaError('');
      setMediaReady(true);
      await syncTracksToPeers();
      return stream;
    } catch {
      setLocalStream(null);
      setMediaReady(false);
      setMediaError(
        'Camera or microphone access is blocked. Allow permissions and try again.',
      );
      return null;
    }
  }, [syncTracksToPeers]);

  const ensurePeerConnection = useCallback(
    (targetSocketId) => {
      if (peersRef.current.has(targetSocketId)) {
        return peersRef.current.get(targetSocketId);
      }

      const connection = new RTCPeerConnection(rtcConfig);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          connection.addTrack(track, localStreamRef.current);
        });
      }

      connection.onicecandidate = (event) => {
        if (event.candidate) {
          socket?.emit('webrtc:ice-candidate', {
            targetSocketId,
            candidate: event.candidate,
          });
        }
      };

      connection.ontrack = (event) => {
        const [stream] = event.streams;
        remoteMapRef.current.set(targetSocketId, stream);
        syncRemoteState();
      };

      connection.onconnectionstatechange = () => {
        if (connection.connectionState === 'connected') {
          setConnectionStatus('Connected to meeting');
        }

        if (['closed', 'failed', 'disconnected'].includes(connection.connectionState)) {
          remoteMapRef.current.delete(targetSocketId);
          peersRef.current.delete(targetSocketId);
          syncRemoteState();
        }
      };

      peersRef.current.set(targetSocketId, connection);
      return connection;
    },
    [socket, syncRemoteState],
  );

  const createOffer = useCallback(
    async (targetSocketId) => {
      const connection = ensurePeerConnection(targetSocketId);

      if (connection.signalingState !== 'stable') {
        return;
      }

      const offer = await connection.createOffer();
      await connection.setLocalDescription(offer);
      socket?.emit('webrtc:offer', {
        targetSocketId,
        sdp: offer,
      });
    },
    [ensurePeerConnection, socket],
  );

  const replaceVideoTrack = useCallback((nextTrack) => {
    peersRef.current.forEach((connection) => {
      const sender = connection
        .getSenders()
        .find((candidate) => candidate.track?.kind === 'video');

      sender?.replaceTrack(nextTrack);
    });
  }, []);

  const restoreCamera = useCallback(async () => {
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      const nextVideoTrack = cameraStream.getVideoTracks()[0];

      replaceVideoTrack(nextVideoTrack);

      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = cameraStream;
      setLocalStream(cameraStream);
      setCameraEnabled(nextVideoTrack?.enabled ?? false);
      setMicEnabled(cameraStream.getAudioTracks()[0]?.enabled ?? false);
      setSharingScreen(false);
      setMediaError('');
      setMediaReady(true);
    } catch {
      setMediaError('Camera could not be restored after screen sharing stopped.');
    }
  }, [replaceVideoTrack]);

  useEffect(() => {
    let mounted = true;
    const peers = peersRef.current;
    const remoteMap = remoteMapRef.current;

    requestLocalMedia().then((stream) => {
      if (!mounted && stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    });

    return () => {
      mounted = false;
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      peers.forEach((connection) => connection.close());
      peers.clear();
      remoteMap.clear();
    };
  }, [requestLocalMedia]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleConnect = () => {
      setConnectionStatus('Connected to meeting');
      socket.emit('presence:sync', { roomId });
    };

    const handleDisconnect = () => {
      setConnectionStatus('Reconnecting to meeting...');
    };

    const handlePresence = async (presence) => {
      const nextDirectory = Object.fromEntries(
        presence.map((participant) => [
          participant.socketId,
          {
            name: participant.name,
            role: participant.role,
          },
        ]),
      );

      setParticipantDirectory(nextDirectory);

      const activeSocketIds = new Set(presence.map((participant) => participant.socketId));

      [...remoteMapRef.current.keys()].forEach((socketId) => {
        if (!activeSocketIds.has(socketId)) {
          remoteMapRef.current.delete(socketId);
        }
      });
      syncRemoteState();

      const others = presence.filter((participant) => participant.socketId !== socket.id);

      if (!others.length) {
        setConnectionStatus('Waiting for another participant...');
      }

      await Promise.all(
        others.map(async (participant) => {
          ensurePeerConnection(participant.socketId);

          if (socket.id.localeCompare(participant.socketId) < 0) {
            await createOffer(participant.socketId);
          }
        }),
      );
    };

    const handleOffer = async ({ senderSocketId, sdp }) => {
      const connection = ensurePeerConnection(senderSocketId);
      await connection.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await connection.createAnswer();
      await connection.setLocalDescription(answer);
      socket.emit('webrtc:answer', {
        targetSocketId: senderSocketId,
        sdp: answer,
      });
    };

    const handleAnswer = async ({ senderSocketId, sdp }) => {
      const connection = peersRef.current.get(senderSocketId);

      if (!connection) {
        return;
      }

      await connection.setRemoteDescription(new RTCSessionDescription(sdp));
    };

    const handleIceCandidate = async ({ senderSocketId, candidate }) => {
      const connection = ensurePeerConnection(senderSocketId);

      try {
        await connection.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Ignore transient ICE sequencing issues during reconnects.
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('presence:update', handlePresence);
    socket.on('webrtc:offer', handleOffer);
    socket.on('webrtc:answer', handleAnswer);
    socket.on('webrtc:ice-candidate', handleIceCandidate);

    if (socket.connected) {
      handleConnect();
    } else {
      setConnectionStatus('Connecting to meeting...');
    }

    socket.emit('presence:sync', { roomId });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('presence:update', handlePresence);
      socket.off('webrtc:offer', handleOffer);
      socket.off('webrtc:answer', handleAnswer);
      socket.off('webrtc:ice-candidate', handleIceCandidate);
    };
  }, [createOffer, ensurePeerConnection, roomId, socket, syncRemoteState]);

  const controls = useMemo(
    () => ({
      toggleMic: () => {
        localStreamRef.current?.getAudioTracks().forEach((track) => {
          track.enabled = !track.enabled;
          setMicEnabled(track.enabled);
        });
      },
      toggleCamera: () => {
        localStreamRef.current?.getVideoTracks().forEach((track) => {
          track.enabled = !track.enabled;
          setCameraEnabled(track.enabled);
        });
      },
      toggleRecording: () => {
        if (!localStreamRef.current) {
          setMediaError('Enable camera and microphone before recording.');
          return;
        }

        if (isRecording) {
          stopRecording();
          return;
        }

        startRecording(localStreamRef.current, onRecordingReady);
      },
    }),
    [isRecording, onRecordingReady, startRecording, stopRecording],
  );

  const toggleScreenShare = async () => {
    if (!sharingScreen) {
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        const displayTrack = displayStream.getVideoTracks()[0];

        replaceVideoTrack(displayTrack);
        localStreamRef.current = new MediaStream([
          displayTrack,
          ...(localStreamRef.current?.getAudioTracks() ?? []),
        ]);
        setLocalStream(localStreamRef.current);
        setSharingScreen(true);
        socket?.emit('screen-share:toggle', { roomId, enabled: true });

        displayTrack.onended = async () => {
          await restoreCamera();
          socket?.emit('screen-share:toggle', { roomId, enabled: false });
        };
      } catch {
        setMediaError('Screen sharing could not be started.');
      }

      return;
    }

    await restoreCamera();
    socket?.emit('screen-share:toggle', { roomId, enabled: false });
  };

  const primaryRemote = remoteStreams[0];
  const otherRemotes = remoteStreams.slice(1);
  const primaryRemoteMeta = primaryRemote
    ? getParticipantMeta(primaryRemote.socketId)
    : null;

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-lg font-semibold">Meeting room</p>
          <p className="text-sm text-slate-500">
            Zoom-style interview call with camera, microphone, screen sharing, and recording.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            {connectionStatus}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            {remoteStreams.length + (localStream ? 1 : 0)} in room
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
            {sharingScreen ? 'Screen sharing live' : 'Camera live'}
          </span>
        </div>
      </div>

      {mediaError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>{mediaError}</span>
          </div>
          <Button variant="secondary" onClick={requestLocalMedia}>
            Retry camera
          </Button>
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-[32px] bg-slate-950">
        {primaryRemote ? (
          <>
            <VideoSurface
              stream={primaryRemote.stream}
              className="h-[460px] w-full"
              fallbackLabel="Waiting for the participant video feed."
            />
            <ParticipantBadge
              title={primaryRemoteMeta?.name || 'Participant'}
              subtitle={`${primaryRemoteMeta?.role || 'Guest'} is in the meeting`}
            />
          </>
        ) : (
          <VideoSurface
            stream={null}
            className="h-[460px] w-full"
            fallbackLabel="Waiting for another participant to join the meeting..."
          />
        )}

        <div className="absolute bottom-4 right-4 w-56 overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-xl">
          <VideoSurface
            stream={localStream}
            muted
            mirrored={!sharingScreen}
            className="h-36 w-full"
            fallbackLabel="Enable camera to preview yourself."
          />
          <div className="space-y-1 px-3 py-2 text-white">
            <p className="text-sm font-semibold">You</p>
            <p className="text-xs text-slate-300">
              {mediaReady
                ? sharingScreen
                  ? 'Sharing your screen'
                  : 'Camera and mic ready'
                : 'Camera not ready'}
            </p>
          </div>
        </div>

        {otherRemotes.length ? (
          <div className="absolute bottom-4 left-4 flex max-w-[calc(100%-17rem)] gap-3 overflow-x-auto pb-1">
            {otherRemotes.map((participant) => {
              const meta = getParticipantMeta(participant.socketId);

              return (
                <div
                  key={participant.socketId}
                  className="w-40 shrink-0 overflow-hidden rounded-3xl border border-white/15 bg-slate-950"
                >
                  <VideoSurface
                    stream={participant.stream}
                    className="h-24 w-full"
                    fallbackLabel="Video unavailable"
                  />
                  <div className="px-3 py-2 text-white">
                    <p className="truncate text-sm font-semibold">{meta.name}</p>
                    <p className="text-xs text-slate-300">{meta.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded-[28px] border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/65">
        <Button variant="secondary" onClick={controls.toggleMic} disabled={!localStream}>
          {micEnabled ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
          {micEnabled ? 'Mute' : 'Unmute'}
        </Button>
        <Button variant="secondary" onClick={controls.toggleCamera} disabled={!localStream}>
          {cameraEnabled ? (
            <Video className="mr-2 h-4 w-4" />
          ) : (
            <VideoOff className="mr-2 h-4 w-4" />
          )}
          {cameraEnabled ? 'Camera off' : 'Camera on'}
        </Button>
        <Button variant="secondary" onClick={toggleScreenShare} disabled={!localStream}>
          <MonitorUp className="mr-2 h-4 w-4" />
          {sharingScreen ? 'Stop share' : 'Share screen'}
        </Button>
        <Button variant={isRecording ? 'danger' : 'secondary'} onClick={controls.toggleRecording}>
          <Square className="mr-2 h-4 w-4" />
          {isRecording ? 'Stop recording' : 'Record local'}
        </Button>
      </div>
    </Card>
  );
};
