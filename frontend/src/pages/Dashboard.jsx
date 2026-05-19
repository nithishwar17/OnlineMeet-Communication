import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Video, LogOut, ArrowRight, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [roomId, setRoomId] = useState('');
  const navigate = useNavigate();

  const handleCreateRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 9);
    navigate(`/room/${newRoomId}`);
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (roomId.trim()) {
      navigate(`/room/${roomId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-darkNavy flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4 flex items-center space-x-4">
        <div className="text-textMuted hidden sm:block">
          Logged in as <span className="text-textMain font-semibold">{user?.name}</span>
        </div>
        <button 
          onClick={logout}
          className="flex items-center space-x-2 bg-charcoal hover:bg-lightCharcoal text-textMain px-4 py-2 rounded-lg transition-colors border border-lightCharcoal"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>

      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-4 bg-accent/10 rounded-full mb-4">
            <Video size={48} className="text-accent" />
          </div>
          <h2 className="text-4xl font-bold text-textMain mb-2">NexMeet</h2>
          <p className="text-textMuted">Connect anywhere, anytime.</p>
        </div>

        <div className="bg-charcoal p-8 rounded-2xl shadow-xl border border-lightCharcoal space-y-6">
          <button
            onClick={handleCreateRoom}
            className="w-full group relative flex justify-center items-center space-x-2 py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-darkNavy bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent focus:ring-offset-darkNavy transition-all shadow-[0_0_15px_rgba(100,255,218,0.3)] hover:shadow-[0_0_25px_rgba(100,255,218,0.5)]"
          >
            <Plus size={20} />
            <span>Create New Room</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-lightCharcoal"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-charcoal text-textMuted">Or join existing</span>
            </div>
          </div>

          <form onSubmit={handleJoinRoom} className="space-y-4">
            <div>
              <label htmlFor="roomId" className="sr-only">Room ID</label>
              <input
                id="roomId"
                type="text"
                required
                className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-lightCharcoal bg-darkNavy text-textMain placeholder-textMuted focus:outline-none focus:ring-accent focus:border-accent focus:z-10 sm:text-sm"
                placeholder="Enter Room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-lightCharcoal text-sm font-medium rounded-lg text-textMain bg-lightCharcoal/50 hover:bg-lightCharcoal focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent focus:ring-offset-darkNavy transition-colors"
            >
              <span>Join Room</span>
              <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
