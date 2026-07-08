const User = require('../models/User'); // Adjusted for JSON-based model
const jwt = require('jsonwebtoken');

// Environment Variables
const JWT_SECRET = (process.env.JWT_SECRET || 'your_jwt_secret').trim();

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function normalizeDigits(value = '') {
  return String(value)
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/\D/g, '');
}

function normalizeMobile(mobile) {
  const digits = normalizeDigits(mobile);
  if (digits.startsWith('98') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

// Send OTP Controller
exports.sendOtp = async (req, res) => {
  const mobile = normalizeMobile(req.body.mobile);
  if (!/^09\d{9}$/.test(mobile)) {
    return res.status(400).json({ message: 'شماره موبایل را به درستی وارد کنید!' });
  }

  try {
    // Generate OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000;

    let user = await User.getUserByMobile(mobile);
    if (!user) {
      user = await User.createUser({ mobile, otpCode, otpExpires });
    } else {
      user = await User.updateUser(user.id, { mobile, otpCode, otpExpires });
    }

    if (!user || user.otpCode !== otpCode) {
      return res.status(500).json({ message: 'خطا در ارسال کد اعتبارسنجی.' });
    }

    // Simulate sending OTP via SMS
    console.log(`OTP for ${mobile} is ${otpCode}`);

    res.json({ message: 'کد اعتبارسنجی ارسال شد.', code: otpCode });
  } catch (error) {
    console.error('Error in sendOtp:', error.message);
    res.status(500).json({ message: 'خطا در ارسال کد اعتبارسنجی.' });
  }
};

// Check OTP Controller
exports.checkOtp = async (req, res) => {
  const mobile = normalizeMobile(req.body.mobile);
  const code = normalizeDigits(req.body.code);
  if (!mobile || !code) {
    return res.status(400).json({ message: 'لطفاً شماره موبایل و کد را وارد کنید!' });
  }

  try {
    const user = await User.getUserByMobile(mobile);
    if (!user) {
      return res.status(400).json({ message: 'کاربری با این شماره تماس وجود ندارد!' });
    }

    if (user.otpCode !== code || !user.otpExpires || Number(user.otpExpires) < Date.now()) {
      return res.status(400).json({ message: 'کد وارد شده فاقد اعتبار است!' });
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { id: user.id, mobile: user.mobile },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    const refreshToken = jwt.sign(
      { id: user.id, mobile: user.mobile },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        mobile: user.mobile,
      },
    });
  } catch (error) {
    console.error('Error in checkOtp:', error.message);
    res.status(500).json({ message: 'خطا در بررسی کد اعتبارسنجی.' });
  }
};

// Refresh Token Controller
exports.refreshToken = (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ message: 'خطای دسترسی، مجددا وارد شوید!' });
  }

  jwt.verify(refreshToken, JWT_SECRET, (err, userData) => {
    if (err) {
      return res.status(403).json({ message: 'خطای دسترسی، مجددا وارد شوید!' });
    }

    const accessToken = jwt.sign(
      { id: userData.id, mobile: userData.mobile },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ accessToken });
  });
};
