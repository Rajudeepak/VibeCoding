import User from '../models/User.js';
import Organization from '../models/Organization.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Extract domain from email
    const domain = email.split('@')[1];
    if (!domain) {
      res.status(400).json({ message: 'Invalid email format' });
      return;
    }

    // Find or create organization
    let organization = await Organization.findOne({ domain });
    if (!organization) {
      // For simplicity, we'll use the domain name as the organization name.
      // In a real app, you might have a separate registration for organizations.
      organization = await Organization.create({ name: domain.split('.')[0], domain });
    }

    const user = await User.create({
      email,
      password,
      organization: organization._id,
    });

    if (user) {
      const token = generateToken(res, user._id);
      res.status(201).json({
        _id: user._id,
        email: user.email,
        organization: {
          _id: organization._id,
          name: organization.name
        },
        token: token,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).populate('organization', 'name');

    if (user && (await user.matchPassword(password))) {
      if (!user.organization) {
        return res.status(400).json({ message: 'User is not associated with a valid organization.' });
      }
      const token = generateToken(res, user._id);
      res.json({
        _id: user._id,
        email: user.email,
        organization: user.organization, // The populated object is already in the correct shape
        token: token,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Error authenticating user:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

export { authUser, registerUser };