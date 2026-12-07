import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProgressDialogProps {
  isOpen: boolean;
  message: string;
}

// 処理中を示すだけのダイアログ。閉じるボタンは持たず、isOpen で開閉する。
// data-html2canvas-ignore で PDF 出力の画像に写り込まないようにする。
export const ProgressDialog: React.FC<ProgressDialogProps> = ({ isOpen, message }) => {
  if (!isOpen) return null;

  return (
    <div
      data-html2canvas-ignore="true"
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <div className="bg-white rounded-xl shadow-2xl px-8 py-6 flex items-center gap-4 animate-fade-in">
        <Loader2 size={28} className="animate-spin text-blue-600" />
        <p className="text-sm font-medium text-gray-700">{message}</p>
      </div>
    </div>
  );
};
