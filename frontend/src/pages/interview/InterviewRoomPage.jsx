import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { ChatPanel } from '../../components/chat/ChatPanel';
import { CollaborativeEditor } from '../../components/editor/CollaborativeEditor';
import { AiAssistantPanel } from '../../components/interview/AiAssistantPanel';
import { InterviewTimer } from '../../components/interview/InterviewTimer';
import { VideoPanel } from '../../components/interview/VideoPanel';
import { Whiteboard } from '../../components/interview/Whiteboard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useCountdown } from '../../hooks/useCountdown';
import { useSocket } from '../../hooks/useSocket';
import { interviewService } from '../../services/interviewService';
import {
  clearCurrentInterview,
  executeCode,
  fetchInterviewByRoom,
} from '../../store/slices/interviewSlice';

export const InterviewRoomPage = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const socket = useSocket();
  const { currentInterview, execution, executionStatus } = useSelector(
    (state) => state.interview,
  );
  const user = useSelector((state) => state.auth.user);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [code, setCode] = useState('// Waiting for the room to sync...');
  const [language, setLanguage] = useState('javascript');
  const [roomState, setRoomState] = useState('loading');
  const [roomError, setRoomError] = useState('');
  const [secondsLeft, setSecondsLeft] = useCountdown(0);

  const inviteToken = useMemo(
    () => new URLSearchParams(location.search).get('invite'),
    [location.search],
  );

  useEffect(() => {
    setRoomState('loading');
    setRoomError('');

    dispatch(fetchInterviewByRoom({ roomId, inviteToken }))
      .unwrap()
      .then(() => {
        setRoomState('ready');
      })
      .catch((error) => {
        setRoomState('error');
        setRoomError(error || 'This interview room is not available right now.');
      });

    return () => {
      dispatch(clearCurrentInterview());
    };
  }, [dispatch, inviteToken, roomId]);

  useEffect(() => {
    if (!currentInterview) {
      return;
    }

    setLanguage(currentInterview.languages?.[0] ?? 'javascript');
    setCode(currentInterview.codingPrompt || '// Start solving here');
    setSecondsLeft(currentInterview.durationMinutes * 60);
  }, [currentInterview, setSecondsLeft]);

  useEffect(() => {
    if (!socket || !currentInterview) {
      return undefined;
    }

    const joinRoom = () => {
      socket.emit('room:join', { roomId });
      socket.emit('presence:sync', { roomId });
    };

    const handleHistory = ({ messages: roomMessages, latestCode }) => {
      setMessages(roomMessages);
      if (latestCode?.content) {
        setCode(latestCode.content);
      }
      if (latestCode?.language) {
        setLanguage(latestCode.language);
      }
    };

    const handleMessage = (message) => {
      setMessages((current) => [...current, message]);
    };

    const handleTyping = ({ name, isTyping }) => {
      setTypingUsers((current) => {
        if (isTyping) {
          return [...new Set([...current, name])];
        }

        return current.filter((value) => value !== name);
      });
    };

    const handleCodeUpdate = ({ content, language: nextLanguage }) => {
      setCode(content);
      if (nextLanguage) {
        setLanguage(nextLanguage);
      }
    };

    const handleTimerUpdate = ({ remainingSeconds }) => {
      setSecondsLeft(remainingSeconds);
    };

    const handleRoomError = ({ message }) => {
      setRoomState('error');
      setRoomError(message || 'This interview room is not available right now.');
    };

    socket.on('connect', joinRoom);
    socket.on('room:history', handleHistory);
    socket.on('room:error', handleRoomError);
    socket.on('chat:new', handleMessage);
    socket.on('chat:typing', handleTyping);
    socket.on('code:update', handleCodeUpdate);
    socket.on('timer:update', handleTimerUpdate);
    joinRoom();

    return () => {
      socket.emit('session:leave', { roomId });
      socket.off('connect', joinRoom);
      socket.off('room:history', handleHistory);
      socket.off('room:error', handleRoomError);
      socket.off('chat:new', handleMessage);
      socket.off('chat:typing', handleTyping);
      socket.off('code:update', handleCodeUpdate);
      socket.off('timer:update', handleTimerUpdate);
    };
  }, [currentInterview, roomId, setSecondsLeft, socket]);

  const handleRecordingReady = async (blob) => {
    if (!currentInterview) {
      return;
    }

    const formData = new FormData();
    formData.append(
      'recording',
      new File([blob], `room-${roomId}.webm`, { type: 'video/webm' }),
    );
    formData.append('mediaType', 'video');

    await interviewService.uploadRecording(currentInterview._id, formData);
  };

  if (roomState === 'error') {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-6 dark:bg-slate-950 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Card className="space-y-4">
            <div>
              <p className="font-display text-2xl font-bold">Interview room unavailable</p>
              <p className="mt-2 text-sm text-slate-500">
                {roomError || 'We could not load this interview room.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Go back
              </Button>
              <Button onClick={() => navigate('/candidate')}>
                Open dashboard
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 dark:bg-slate-950 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge>{currentInterview?.difficulty ?? 'intermediate'}</Badge>
              <Badge className="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200">
                Room {roomId}
              </Badge>
            </div>
            <h1 className="font-display text-3xl font-bold">
              {currentInterview?.title ?? 'Interview room'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {currentInterview?.roleTitle ?? 'Preparing room...'}
            </p>
            {currentInterview ? (
              <p className="mt-1 text-sm text-slate-500">
                Scheduled for {new Date(currentInterview.scheduledStartAt).toLocaleString()}
              </p>
            ) : null}
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => socket?.emit('timer:sync', { roomId, remainingSeconds: secondsLeft })}
            >
              Sync timer
            </Button>
            {user?.role !== 'candidate' && currentInterview ? (
              <Button
                onClick={async () => {
                  await interviewService.updateInterviewStatus(
                    currentInterview._id,
                    'completed',
                  );
                  navigate(`/results/${currentInterview._id}`);
                }}
              >
                End interview
              </Button>
            ) : null}
          </div>
        </div>

        <InterviewTimer
          secondsLeft={secondsLeft}
          onSync={() => socket?.emit('timer:sync', { roomId, remainingSeconds: secondsLeft })}
        />

        <div className="grid gap-4 2xl:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <VideoPanel socket={socket} roomId={roomId} onRecordingReady={handleRecordingReady} />
            <CollaborativeEditor
              language={language}
              code={code}
              onCodeChange={(value) => {
                setCode(value);
                socket?.emit('code:sync', { roomId, language, content: value });
              }}
              onLanguageChange={(value) => {
                setLanguage(value);
                socket?.emit('code:sync', { roomId, language: value, content: code });
              }}
              execution={execution}
              isRunning={executionStatus === 'loading'}
              onRun={() => dispatch(executeCode({ source: code, language }))}
            />
            <Whiteboard socket={socket} roomId={roomId} />
          </div>

          <div className="space-y-4">
            <Card className="space-y-3">
              <p className="font-display text-lg font-semibold">Interview brief</p>
              <p className="text-sm text-slate-500">
                {currentInterview?.description || currentInterview?.codingPrompt || 'No brief added yet.'}
              </p>
            </Card>
            <AiAssistantPanel
              prompt={currentInterview?.codingPrompt || currentInterview?.description || ''}
              code={code}
              language={language}
              roleTitle={currentInterview?.roleTitle || 'Software Engineer'}
            />
            <div className="min-h-[420px]">
              <ChatPanel
                messages={messages}
                typingUsers={typingUsers}
                onTyping={(isTyping) => socket?.emit('chat:typing', { roomId, isTyping })}
                onSend={(content) => socket?.emit('chat:send', { roomId, content })}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
