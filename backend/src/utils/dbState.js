import mongoose from 'mongoose';

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
