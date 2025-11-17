
import React, { useState, useEffect, useRef, useCallback } from 'react';

// Interface for a lap record
interface Lap {
  lapNumber: number;
  lapTime: number;
  totalTime: number;
}

// Helper function to format time from milliseconds to MM:SS.ms
const formatTime = (timeInMs: number): string => {
    const minutes = Math.floor(timeInMs / 60000).toString().padStart(2, '0');
    const seconds = Math.floor((timeInMs % 60000) / 1000).toString().padStart(2, '0');
    const milliseconds = Math.floor((timeInMs % 1000) / 10).toString().padStart(2, '0');
    return `${minutes}:${seconds}.${milliseconds}`;
};


// Main Stopwatch Application Component
const App: React.FC = () => {
    const [time, setTime] = useState<number>(0);
    const [isActive, setIsActive] = useState<boolean>(false);
    const [laps, setLaps] = useState<Lap[]>([]);
    const intervalRef = useRef<number | null>(null);

    // Effect to handle the timer interval
    useEffect(() => {
        if (isActive) {
            intervalRef.current = window.setInterval(() => {
                setTime((prevTime) => prevTime + 10);
            }, 10);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isActive]);

    // Toggles the stopwatch between running and paused states
    const handleToggle = useCallback(() => {
        setIsActive(!isActive);
    }, [isActive]);

    // Resets the stopwatch to its initial state
    const handleReset = useCallback(() => {
        setIsActive(false);
        setTime(0);
        setLaps([]);
    }, []);

    // Records a new lap
    const handleLap = useCallback(() => {
        if (isActive) {
            const lastLapTotalTime = laps.length > 0 ? laps[0].totalTime : 0;
            const lapTime = time - lastLapTotalTime;
            const newLap: Lap = { lapNumber: laps.length + 1, lapTime, totalTime: time };
            setLaps(prevLaps => [newLap, ...prevLaps]);
        }
    }, [isActive, time, laps]);
    
    // Determine overall min and max lap times for color coding
    const lapTimes = laps.map(l => l.lapTime);
    const minLapTime = laps.length > 1 ? Math.min(...lapTimes) : null;
    const maxLapTime = laps.length > 1 ? Math.max(...lapTimes) : null;

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
            <main className="w-full max-w-md mx-auto flex flex-col items-center justify-center flex-grow">
                {/* Timer Display */}
                <div className="w-full text-center mb-8">
                    <h1 className="text-8xl md:text-9xl font-roboto-mono tracking-tight">
                        {formatTime(time)}
                    </h1>
                </div>

                {/* Control Buttons */}
                <div className="w-full flex justify-between items-center mb-8 px-2">
                    <button
                        onClick={isActive ? handleLap : handleReset}
                        disabled={!isActive && time === 0}
                        className={`w-24 h-24 rounded-full text-lg font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 
                        ${!isActive && time === 0 
                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                            : 'bg-gray-800 text-white hover:bg-gray-700 focus:ring-gray-600'}`}
                    >
                        {isActive ? 'Lap' : 'Reset'}
                    </button>
                    <button
                        onClick={handleToggle}
                        className={`w-24 h-24 rounded-full text-lg font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 
                        ${isActive 
                            ? 'bg-red-800 text-red-100 hover:bg-red-700 focus:ring-red-600' 
                            : 'bg-green-800 text-green-100 hover:bg-green-700 focus:ring-green-600'}`}
                    >
                        {isActive ? 'Pause' : 'Start'}
                    </button>
                </div>

                {/* Laps List */}
                <div className="w-full bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                    <div className="max-h-80 overflow-y-auto">
                        {laps.length > 0 ? (
                            <table className="w-full text-left font-roboto-mono">
                                <thead className="sticky top-0 bg-gray-800">
                                    <tr>
                                        <th className="p-4 text-sm font-medium text-gray-400">Lap</th>
                                        <th className="p-4 text-sm font-medium text-gray-400">Lap Time</th>
                                        <th className="p-4 text-sm font-medium text-gray-400 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {laps.map((lap, index) => (
                                        <tr key={lap.lapNumber} className={`border-t border-gray-700 ${
                                            lap.lapTime === minLapTime ? 'text-green-400' :
                                            lap.lapTime === maxLapTime ? 'text-red-400' : 
                                            'text-gray-200'
                                        }`}>
                                            <td className="p-4">{lap.lapNumber}</td>
                                            <td className="p-4">{formatTime(lap.lapTime)}</td>
                                            <td className="p-4 text-right">{formatTime(lap.totalTime)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="text-center p-8 text-gray-500">
                                <p>Start the timer to record laps.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
