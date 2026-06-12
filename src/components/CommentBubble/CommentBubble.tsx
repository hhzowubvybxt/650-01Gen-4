import { useState } from 'react';
import { MessageSquare, Edit2, Trash2, Check, X } from 'lucide-react';
import type { ReviewComment } from '@/types';
import { cn } from '@/lib/utils';

interface CommentBubbleProps {
  comment: ReviewComment;
  onEdit?: (id: string, content: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

export default function CommentBubble({
  comment,
  onEdit,
  onDelete,
  className,
}: CommentBubbleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const handleSave = () => {
    if (onEdit && editContent.trim()) {
      onEdit(comment.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditContent(comment.content);
    setIsEditing(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className={cn(
        'bg-white border border-slate-200 rounded-lg p-3 shadow-sm',
        'before:content-[""] before:absolute before:-left-2 before:top-4 before:border-8',
        'before:border-transparent before:border-r-white',
        'relative',
        className
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
            {comment.reviewerName.charAt(0)}
          </div>
          <span className="text-sm font-medium text-slate-700">{comment.reviewerName}</span>
          <span className="text-xs text-slate-400">{formatDate(comment.createdAt)}</span>
        </div>
        
        {onEdit && onDelete && !isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 text-slate-400 hover:text-sky-600 rounded transition-colors"
              title="编辑"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(comment.id)}
              className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
              title="删除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div>
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none"
            rows={3}
            autoFocus
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={handleCancel}
              className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-2 py-1 text-xs text-white bg-sky-600 hover:bg-sky-700 rounded transition-colors flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              保存
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
          <MessageSquare className="w-4 h-4 text-sky-500 mt-0.5 flex-shrink-0" />
          {comment.content}
        </p>
      )}
    </div>
  );
}
