import FreeTime from "../Models/FreeTimeModel.js";
import FriendRequest, { Friendship } from "../Models/FriendModel.js";
import User from "../Models/UserModel.js";

// Get current user profile
export const getUserProfile = async (req, res) => {
  try {
    // req.user is set by verifyToken middleware
    res.status(200).json({
      message: "Profile retrieved successfully",
      user: {
        id: req.user._id,
        username: req.user.username,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ 
      message: "Error retrieving profile", 
      error: error.message 
    });
  }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const oldUsername = req.user.username;

    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }
    
    // Check if username is already taken
    if (username !== oldUsername) {
      const existingUser = await User.findOne({ 
        username, 
        _id: { $ne: req.user._id } 
      });
      
      if (existingUser) {
        return res.status(400).json({ 
          message: "Username already taken" 
        });
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { username },
      { new: true, runValidators: true }
    ).select('-password');

    // friends, requests and free time point at the username, so move them over too
    if (username !== oldUsername) {
      await Promise.all([
        FriendRequest.updateMany({ senderUsername: oldUsername }, { senderUsername: username }),
        FriendRequest.updateMany({ receiverUsername: oldUsername }, { receiverUsername: username }),
        Friendship.updateMany({ firstUsername: oldUsername }, { firstUsername: username }),
        Friendship.updateMany({ secondUsername: oldUsername }, { secondUsername: username }),
        FreeTime.updateMany({ username: oldUsername }, { username }),
      ]);
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
      },
    });
  } catch (error) {
    res.status(500).json({ 
      message: "Error updating profile", 
      error: error.message 
    });
  }
};



//  updating online status
// recieve update request from frontend/ true/false
// if online set online el set offline el 500
export const checkeOnlineStatus = async (req,res)=>{
  try {
    // const User= 
    const is_online = Boolean(req.body.is_online);
    await User.findByIdAndUpdate(req.user._id, { is_online });
    if (is_online){
     return  res.status(200).json({
        message: "User is Online",
        is_online: is_online,
      })
    }
    
     else{ 
      return  res.status(200).json({
        message: "User is Offline",
        is_online: is_online
      });
      }

  } catch (error) {
    return res.status(500).json({ 
      message: "Error updating online status", 
      error: error.message 
    })
}
}
