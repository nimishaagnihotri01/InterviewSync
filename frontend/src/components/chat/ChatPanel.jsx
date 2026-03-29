import { Send } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export const ChatPanel = ({ messages, typingUsers, onTyping, onSend }) => {
  const [value, setValue] = useState('');

  const typingLabel = useMemo(() => {
    if (!typingUsers.length) {
      return '';
    }

    return `${typingUsers.join(', ')} typing...`;
  }, [typingUsers]);

  const submit = (event) => {
    event.preventDefault();

    if (!value.trim()) {
      return;
    }

    onSend(value.trim());
    setValue('');
    onTyping(false);
  };

  return (
    <Card className="flex h-full flex-col gap-4">
      <div>
        <p className="font-display text-lg font-semibold">Live chat</p>
        <p className="text-sm text-slate-500">Short prompts, clarifications, and running notes.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {messages.map((message) => (
          <div
            key={message._id ?? `${message.sender?._id}-${message.createdAt}`}
            className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800"
          >
            <p className="text-xs font-semibold text-slate-500">
              {message.sender?.firstName || 'System'} {message.sender?.lastName || ''}
            </p>
            <p className="mt-1 text-sm">{message.content}</p>
          </div>
        ))}
      </div>

      <p className="min-h-5 text-xs text-slate-500">{typingLabel}</p>

      <form onSubmit={submit} className="flex gap-3">
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            onTyping(Boolean(event.target.value));
          }}
          placeholder="Message the room"
          className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <Button type="submit" className="px-4">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
};
