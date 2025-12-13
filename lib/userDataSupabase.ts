import { categoryService, walletService } from './supabaseServices';

export type Category = {
  id: string;
  name: string;
  icon: string;
  userId: string;
};

export type Wallet = {
  id: number;
  name: string;
  amount: number;
  icon: string;
  userId: string;
};

export async function getUserCategories(userId: string): Promise<Category[]> {
  try {
    const categories = await categoryService.getCategories(userId);

    if (categories.length === 0) {
      // Create default categories for new users
      const defaultCategories = await categoryService.createDefaultCategories(userId);
      return defaultCategories.map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        userId: cat.user_id,
      }));
    }

    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      userId: cat.user_id,
    }));
  } catch (error) {
    console.error('Error getting user categories:', error);
    return [];
  }
}

export async function addUserCategory(userId: string, name: string, icon: string): Promise<Category> {
  const newCategory = await categoryService.createCategory({
    name,
    icon,
    user_id: userId,
  });

  return {
    id: newCategory.id,
    name: newCategory.name,
    icon: newCategory.icon,
    userId: newCategory.user_id,
  };
}

export async function updateUserCategory(userId: string, id: string, name: string, icon: string): Promise<void> {
  await categoryService.updateCategory(id, userId, { name, icon });
}

export async function deleteUserCategory(userId: string, id: string): Promise<void> {
  await categoryService.deleteCategory(id, userId);
}

export async function getUserWallets(userId: string): Promise<Wallet[]> {
  try {
    const wallets = await walletService.getWallets(userId);

    if (wallets.length === 0) {
      // Create default wallets for new users
      const defaultWallets = await walletService.createDefaultWallets(userId);
      return defaultWallets.map(wallet => ({
        id: wallet.id,
        name: wallet.name,
        amount: wallet.amount,
        icon: wallet.icon,
        userId: wallet.user_id,
      }));
    }

    return wallets.map(wallet => ({
      id: wallet.id,
      name: wallet.name,
      amount: wallet.amount,
      icon: wallet.icon,
      userId: wallet.user_id,
    }));
  } catch (error) {
    console.error('Error getting user wallets:', error);
    return [];
  }
}

export async function addUserWallet(userId: string, name: string, amount: number, icon: string): Promise<Wallet> {
  const newWallet = await walletService.createWallet({
    name,
    amount,
    icon,
    user_id: userId,
  });

  return {
    id: newWallet.id,
    name: newWallet.name,
    amount: newWallet.amount,
    icon: newWallet.icon,
    userId: newWallet.user_id,
  };
}

export async function updateUserWallet(userId: string, id: number, name: string, amount: number, icon: string): Promise<void> {
  await walletService.updateWallet(id, userId, { name, amount, icon });
}

export async function deleteUserWallet(userId: string, id: number): Promise<void> {
  await walletService.deleteWallet(id, userId);
}