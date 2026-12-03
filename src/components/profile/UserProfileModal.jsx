import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { Mail } from 'lucide-react';

export function UserProfileModal({ isOpen, onClose }) {
  const { user, updateProfile, error, clearError } = useAuthStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setEmail(user.email || '');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setIsSubmitting(true);

    try {
      await updateProfile({
        first_name: firstName,
        last_name: lastName,
        email: email,
      });

      toast.success('تم تحديث بيانات الحساب الشخصي بنجاح');
      onClose();
    } catch (_) {
      // Error in Zustand store state
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={isSubmitting ? () => {} : onClose} title="الملف الشخصي والحساب">
      <div className="space-y-4">
        {/* Readonly Identity Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500 block">اسم المستخدم:</span>
            <span className="font-mono font-bold text-slate-800">{user.username}</span>
          </div>
          <div className="text-left">
            <span className="text-slate-500 block">الدور الوظيفي:</span>
            <span className="inline-block bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-semibold mt-0.5">
              {user.role_display || user.role}
            </span>
          </div>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="الاسم الأول (First Name)"
            placeholder="أدخل الاسم الأول"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            disabled={isSubmitting}
            required
          />

          <Input
            label="اسم العائلة (Last Name)"
            placeholder="أدخل الكنية / اسم العائلة"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            disabled={isSubmitting}
            required
          />

          <Input
            label="البريد الإلكتروني (Email)"
            type="email"
            placeholder="name@example.com"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            required
          />

          <div className="pt-3 flex gap-3">
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="flex-1"
            >
              حفظ التعديلات
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
