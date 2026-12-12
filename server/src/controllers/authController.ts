import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/auth';
import { store } from '../models/store';
import { config } from '../config/env';
import { UserRole } from '../models/User';

export async function register(req: AuthRequest, res: Response) {
  try {
    const { name, email, password, role = 'BUYER', phone, location, farmDetails, vendorDetails } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const existingUser = await store.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const validRole: UserRole = ['FARMER', 'BUYER', 'VENDOR', 'ADMIN'].includes(role.toUpperCase())
      ? (role.toUpperCase() as UserRole)
      : 'BUYER';

    const newUser = await store.createUser({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: validRole,
      phone,
      location,
      farmDetails: validRole === 'FARMER' ? farmDetails : undefined,
      vendorDetails: validRole === 'VENDOR' ? vendorDetails : undefined
    });

    const token = jwt.sign(
      {
        id: newUser.id || newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      },
      config.authSecret,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: {
        id: newUser.id || newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        location: newUser.location
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed.'
    });
  }
}

export async function login(req: AuthRequest, res: Response) {
  try {
    const { email, phone, identifier, password } = req.body;
    const loginKey = (email || phone || identifier || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({
        success: false,
        message: 'Phone number or email and password are required.'
      });
    }

    // Lookup user by email or phone
    let user = await store.findUserByEmail(loginKey);
    if (!user) {
      // Check phone match across all users
      const allUsers = await store.listUsers();
      const cleanPhone = loginKey.replace(/[^\d]/g, '');
      user = allUsers.find((u: any) => {
        if (!u.phone) return false;
        const uPhone = u.phone.replace(/[^\d]/g, '');
        return uPhone.includes(cleanPhone) || cleanPhone.includes(uPhone);
      });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email, phone number, or password.'
      });
    }

    if (user.passwordHash) {
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email, phone number, or password.'
        });
      }
    } else {
      return res.status(401).json({
        success: false,
        message: 'Account credentials require password reset.'
      });
    }

    const token = jwt.sign(
      {
        id: user.id || user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      config.authSecret,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        farmDetails: user.farmDetails,
        vendorDetails: user.vendorDetails
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed.'
    });
  }
}

export async function logout(req: AuthRequest, res: Response) {
  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
}

export async function getMe(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  }

  const user = await store.findUserById(req.user.id);
  if (!user) {
    return res.json({
      success: true,
      user: req.user
    });
  }

  res.json({
    success: true,
    user: {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      location: user.location,
      farmDetails: user.farmDetails,
      vendorDetails: user.vendorDetails
    }
  });
}

export async function googleAuth(req: AuthRequest, res: Response) {
  try {
    const { email, name, googleId, avatar, role = 'BUYER' } = req.body;
    if (!email || !name) {
      return res.status(400).json({ success: false, message: 'Google email and name are required.' });
    }
    let user = await store.findUserByEmail(email);
    if (!user) {
      const passwordHash = await bcrypt.hash(googleId || Math.random().toString(), 10);
      const validRole: UserRole = ['FARMER', 'BUYER', 'VENDOR', 'ADMIN'].includes(role.toUpperCase())
        ? (role.toUpperCase() as UserRole)
        : 'BUYER';
      user = await store.createUser({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: validRole,
        location: 'India'
      });
    }

    const token = jwt.sign(
      {
        id: user.id || user._id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      config.authSecret,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      message: 'Google authentication successful.',
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        farmDetails: user.farmDetails,
        vendorDetails: user.vendorDetails
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Google auth failed.' });
  }
}

