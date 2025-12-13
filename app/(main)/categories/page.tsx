'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { dataService } from '@/lib/data-service';
import type { Category } from '@/types';
import { CategoryEditForm } from '@/components/CategoryEditForm';
import { useSearchParams } from 'next/navigation';

export default function CategoriesPage() {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();
  const openCategoryId = searchParams.get('open');

  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const loadCategories = async () => {
      if (user?.id) {
        const userCategories = await dataService.getCategories(user.id);
        setCategories(userCategories);
      }
    };
    loadCategories();
  }, [user]);

  const handleUpdate = async () => {
    if (user?.id) {
      const userCategories = await dataService.getCategories(user.id);
      setCategories(userCategories);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-wrap gap-4">
      {categories.map((category) => (
        <CategoryEditForm
          key={category.id}
          category={category}
          isOpen={category.id === openCategoryId}
          onUpdate={handleUpdate}
        />
      ))}
    </div>
  );
}
