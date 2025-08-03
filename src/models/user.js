import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
const { Schema } = mongoose;

const UserSchema = new Schema({
   googleId: {
      type: String,
      unique: true,
      sparse: true  // Allows this field to be empty for non-Google users
   },
   username: {
      type: String,
   },
   phoneNumber: {
      type: String
   },
   email: {
      type: String,
      unique: [true, 'Email Already Exists'],
   },
   password: {
      type: String,
      required: true
   },
   image: {
      public_id: {
         type: String,
         default: '',
         required: function () {
            return this.image?.url !== '';
         }
      },
      url: {
         type: String,
         default: '',
         required: function () {
            return this.image?.public_id !== '';
         }
      }
   },
   role: {
      type: String,
      enum: ["Gardener", "Supervisor", "Homeowner", "Admin"],
      default: 'Gardener',
   },
   city: {
      type: String,
      default: ''
   },
   address: {
      type: String,
      default: ''
   },
   location: {
      type: {
         type: String,
         default: "Point",
      },
      coordinates: {
         type: [Number], // [longitude, latitude]
      },
   },
   joinedGroups: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
   }],
   preferences: {
      favoritePlants: [{ type: String }],
   },
   
   reminders: [{
      task: {
         type: String, // E.g., "Watering", "Pruning", "Fertilizing"
         required: true
      },
      plantName: {
         type: String, 
      },
      alertDateTime: {
         type: Date,
         required: true
      },
      repeat: {
         type: String,
         enum: ['None', 'Daily', 'Weekly', 'Monthly'],
         default: 'None'
      },
      isSent: {
         type: Boolean,
         default: false
      }
   }],
   accessToken: {
      type: Object,
      default: {}
   },
   refreshToken: {
      type: Object,
      default: {}
   }

}, { timestamps: true });

UserSchema.pre('save', function (next) {
   if (this.phoneNumber && !this.phoneNumber.startsWith('+92')) {
      this.phoneNumber = `+92${this.phoneNumber}`
   }
   // if (this.isAdmin) {
   //     this.isBlocked = undefined;
   // }
   next();
});


UserSchema.statics.hashedPassword = async function (password) {
   return await bcrypt.hash(password, 10);
};


UserSchema.methods.isPasswordMatched = async function (password) {
   return await bcrypt.compare(password, this.password);
};


UserSchema.statics.findUser = function (email) {
   return this.findOne({ email: email });
};

UserSchema.index({ location: "2dsphere" });

export const User = mongoose.model('User', UserSchema);