'use client';
import DetailView from '@/components/pages/HR/DeatilView';
import { useParams } from 'next/navigation';
import { getCurrentUser } from '@/utils/auth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDetailPage() {
  const params = useParams();
  const { id } = params;
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'owner') {
      router.push('/login');
    } else {
      setUser(currentUser);
    }
  }, [router]);

  if (!user) return null;

  return <DetailView employeeId={id} />;
}