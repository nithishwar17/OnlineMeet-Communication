import React, { useEffect, useRef, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';
import Peer from 'simple-peer/simplepeer.min.js'; // Using minified version to avoid process/global issues in vite
import { Mic, MicOff, Video as VideoIcon, VideoOff, MonitorUp, PhoneOff } from 'lucide-react';

const Room = () => {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const socket = useContext(SocketContext);
  const { user } = useContext(AuthContext);

  const [peers, setPeers] = useState([]);
  const [stream, setStream] = useState(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const localVideoRef = useRef();
  const peersRef = useRef([]);

  useEffect(() => {
    if (!socket) return;

    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((currentStream) => {
      setStream(currentStream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = currentStream;
      }

      socket.emit('join-room', roomId, user.id);

      socket.on('user-connected', (userId, socketId) => {
        const peer = createPeer(socketId, socket.id, currentStream);
        peersRef.current.push({
          peerID: socketId,
          peer,
        });
        setPeers((users) => [...users, { peerID: socketId, peer }]);
      });

      socket.on('offer', (payload) => {
        const peer = addPeer(payload.signal, payload.caller, currentStream);
        peersRef.current.push({
          peerID: payload.caller,
          peer,
        });
        setPeers((users) => [...users, { peerID: payload.caller, peer }]);
      });

      socket.on('answer', (payload) => {
        const item = peersRef.current.find((p) => p.peerID === payload.target);
        if (item) {
          item.peer.signal(payload.signal);
        }
      });

      socket.on('ice-candidate', (incoming) => {
        // simple-peer handles ICE through signaling automatically
      });

      socket.on('user-disconnected', (userId, socketId) => {
        const peerObj = peersRef.current.find(p => p.peerID === socketId);
        if (peerObj) {
          peerObj.peer.destroy();
        }
        peersRef.current = peersRef.current.filter(p => p.peerID !== socketId);
        setPeers(users => users.filter(p => p.peerID !== socketId));
      });
    }).catch(err => console.error("Error accessing media devices.", err));

    return () => {
      socket.off('user-connected');
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      socket.off('user-disconnected');
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      peersRef.current.forEach(p => p.peer.destroy());
    };
  }, [socket, roomId, user.id]);

  function createPeer(userToSignal, callerID, stream) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on('signal', (signal) => {
      socket.emit('offer', {
        target: userToSignal,
        caller: callerID,
        signal,
      });
    });

    return peer;
  }

  function addPeer(incomingSignal, callerID, stream) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
    });

    peer.on('signal', (signal) => {
      socket.emit('answer', { signal, target: callerID });
    });

    peer.signal(incomingSignal);

    return peer;
  }

  const toggleMute = () => {
    if (stream) {
      stream.getAudioTracks()[0].enabled = isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks()[0].enabled = isVideoOff;
      setIsVideoOff(!isVideoOff);
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ cursor: true });
        const videoTrack = screenStream.getVideoTracks()[0];
        
        peersRef.current.forEach(({ peer }) => {
          peer.replaceTrack(stream.getVideoTracks()[0], videoTrack, stream);
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        videoTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);
      } catch (error) {
        console.error("Error sharing screen", error);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    const videoTrack = stream.getVideoTracks()[0];
    peersRef.current.forEach(({ peer }) => {
      const currentTrack = peer.streams[0].getVideoTracks()[0];
      if (currentTrack) peer.replaceTrack(currentTrack, videoTrack, stream);
    });
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
    setIsScreenSharing(false);
  };

  const leaveRoom = () => {
    navigate('/dashboard');
  };

  return (
    <div className="h-screen w-full bg-darkNavy flex flex-col relative overflow-hidden">
      {/* Top Bar */}
      <div className="absolute top-0 w-full p-4 flex justify-between items-center z-10 bg-gradient-to-b from-charcoal/80 to-transparent">
        <div className="text-textMain font-semibold text-lg drop-shadow-md">
          Room: <span className="text-accent">{roomId}</span>
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex-1 flex justify-center items-center p-4 relative z-0">
        {peers.length === 0 ? (
          <div className="text-textMuted flex flex-col items-center justify-center animate-pulse">
            <VideoIcon size={48} className="mb-4 text-lightCharcoal" />
            <p>Waiting for others to join...</p>
          </div>
        ) : (
          <div className="grid gap-4 w-full h-full max-h-[80vh] p-8" style={{
            gridTemplateColumns: peers.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(400px, 1fr))'
          }}>
            {peers.map((peerObj, index) => {
              return (
                <VideoPeer key={peerObj.peerID} peer={peerObj.peer} />
              );
            })}
          </div>
        )}
      </div>

      {/* Local Video Picture-in-Picture */}
      <div className="absolute bottom-24 right-6 w-48 aspect-video bg-charcoal rounded-xl overflow-hidden shadow-2xl border-2 border-lightCharcoal z-20 transition-transform hover:scale-105">
        <video 
          ref={localVideoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover mirror"
        />
        <div className="absolute bottom-2 left-2 bg-darkNavy/70 px-2 py-1 rounded text-xs text-textMain backdrop-blur-sm">
          You {isMuted && '(Muted)'}
        </div>
      </div>

      {/* Control Bar */}
      <div className="absolute bottom-0 w-full p-6 flex justify-center z-30 bg-gradient-to-t from-darkNavy to-transparent">
        <div className="flex space-x-4 bg-charcoal/80 backdrop-blur-md px-6 py-3 rounded-full border border-lightCharcoal/50 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
          <button 
            onClick={toggleMute}
            className={`p-3 rounded-full transition-all ${isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-lightCharcoal text-textMain hover:bg-lightCharcoal/80'}`}
            title="Toggle Microphone"
          >
            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <button 
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-all ${isVideoOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-lightCharcoal text-textMain hover:bg-lightCharcoal/80'}`}
            title="Toggle Camera"
          >
            {isVideoOff ? <VideoOff size={24} /> : <VideoIcon size={24} />}
          </button>
          <button 
            onClick={toggleScreenShare}
            className={`p-3 rounded-full transition-all ${isScreenSharing ? 'bg-accent/20 text-accent hover:bg-accent/30' : 'bg-lightCharcoal text-textMain hover:bg-lightCharcoal/80'}`}
            title="Share Screen"
          >
            <MonitorUp size={24} />
          </button>
          <div className="w-px bg-lightCharcoal/50 mx-2"></div>
          <button 
            onClick={leaveRoom}
            className="p-3 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_25px_rgba(239,68,68,0.5)]"
            title="Leave Call"
          >
            <PhoneOff size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

const VideoPeer = ({ peer }) => {
  const ref = useRef();

  useEffect(() => {
    peer.on('stream', (stream) => {
      if (ref.current) {
        ref.current.srcObject = stream;
      }
    });
  }, [peer]);

  return (
    <div className="relative w-full h-full bg-black rounded-2xl overflow-hidden shadow-xl border border-lightCharcoal group">
      <video ref={ref} autoPlay playsInline className="w-full h-full object-cover" />
      <div className="absolute top-4 left-4 bg-darkNavy/60 px-3 py-1.5 rounded-lg text-sm text-textMain backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
        Participant
      </div>
    </div>
  );
}

export default Room;
