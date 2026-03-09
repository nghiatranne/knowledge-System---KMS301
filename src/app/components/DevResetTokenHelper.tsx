import { useState, useEffect } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface ResetToken {
  email: string;
  token: string;
  expiresAt: number;
}

/**
 * Dev helper component to display reset password tokens
 * Only shown in demo environment
 */
export function DevResetTokenHelper() {
  const [tokens, setTokens] = useState<ResetToken[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const data = localStorage.getItem('app_reset_tokens');
        if (data) {
          const parsed = JSON.parse(data) as ResetToken[];
          const valid = parsed.filter(t => t.expiresAt > Date.now());
          setTokens(valid);
        } else {
          setTokens([]);
        }
      } catch {
        setTokens([]);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (tokens.length === 0) return null;

  const handleCopyToken = (token: string, email: string) => {
    // Fallback copy method for when Clipboard API is blocked
    const fallbackCopy = (text: string) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        return true;
      } catch {
        return false;
      } finally {
        document.body.removeChild(textarea);
      }
    };

    // Try modern Clipboard API first, then fallback
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(token)
        .then(() => {
          toast.success('Token đã được sao chép!', {
            description: `Token cho ${email}`,
          });
        })
        .catch(() => {
          // Fallback to execCommand
          if (fallbackCopy(token)) {
            toast.success('Token đã được sao chép!', {
              description: `Token cho ${email}`,
            });
          } else {
            toast.error('Không thể sao chép token', {
              description: 'Vui lòng copy thủ công',
            });
          }
        });
    } else {
      // Use fallback directly if Clipboard API not available
      if (fallbackCopy(token)) {
        toast.success('Token đã được sao chép!', {
          description: `Token cho ${email}`,
        });
      } else {
        toast.error('Không thể sao chép token', {
          description: 'Vui lòng copy thủ công',
        });
      }
    }
  };

  const handleOpenResetLink = (token: string) => {
    const url = `${window.location.origin}/reset-password?token=${token}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl shadow-xl p-4">
        <div className="flex items-start gap-2 mb-3">
          <div className="bg-yellow-400 rounded-lg p-1.5">
            <svg className="w-4 h-4 text-yellow-900" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-yellow-900">Dev Mode: Reset Tokens</h3>
            <p className="text-xs text-yellow-700 mt-0.5">
              Các token reset password đang hoạt động
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          {tokens.map((token, i) => (
            <div key={i} className="bg-white rounded-lg p-3 border border-yellow-200">
              <p className="text-xs font-medium text-gray-700 mb-1">{token.email}</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs bg-gray-100 px-2 py-1 rounded font-mono text-gray-600 overflow-hidden text-ellipsis whitespace-nowrap">
                  {token.token}
                </code>
                <button
                  onClick={() => handleCopyToken(token.token, token.email)}
                  className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                  title="Copy token"
                >
                  <Copy className="w-3.5 h-3.5 text-gray-600" />
                </button>
                <button
                  onClick={() => handleOpenResetLink(token.token)}
                  className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                  title="Open reset link"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-gray-600" />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Hết hạn: {new Date(token.expiresAt).toLocaleTimeString('vi-VN')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}