import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { TransactionType } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const DEFAULT_CATEGORIES = [
  { name: 'เงินเดือน', type: TransactionType.income, icon: 'FaBriefcase', color: '#10b981', isDefault: true },
  { name: 'รายได้พิเศษ', type: TransactionType.income, icon: 'FaStar', color: '#34d399', isDefault: true },
  { name: 'ค่าอาหาร', type: TransactionType.expense, icon: 'FaUtensils', color: '#f43f5e', isDefault: true },
  { name: 'ค่าเดินทาง', type: TransactionType.expense, icon: 'FaCar', color: '#f59e0b', isDefault: true },
  { name: 'ค่าที่พัก', type: TransactionType.expense, icon: 'FaHome', color: '#8b5cf6', isDefault: true },
  { name: 'บันเทิง', type: TransactionType.expense, icon: 'FaFilm', color: '#ec4899', isDefault: true },
  { name: 'ช้อปปิ้ง', type: TransactionType.expense, icon: 'FaShoppingBag', color: '#06b6d4', isDefault: true },
  { name: 'สุขภาพ', type: TransactionType.expense, icon: 'FaPills', color: '#14b8a6', isDefault: true },
  { name: 'อื่นๆ', type: TransactionType.expense, icon: 'FaBox', color: '#64748b', isDefault: true },
];

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        // Automatically assign default categories to the new user
        categories: {
          create: DEFAULT_CATEGORIES
        }
      }
    });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Login failed' });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    res.json({ id: user.id, email: user.email, name: user.name });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
