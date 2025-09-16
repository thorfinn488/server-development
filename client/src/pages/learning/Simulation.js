import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, CheckCircle } from 'lucide-react';
import SimulationPlayer from '../../components/learning/SimulationPlayer';

const Simulation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch simulation data based on module ID
    const fetchSimulation = async () => {
      try {
        setLoading(true);
        // This would typically fetch from your API
        // const response = await fetch(`/api/learning/${id}/simulation`);
        // const data = await response.json();
        
        // Mock data for now
        const mockSimulation = {
          id: id,
          title: "Earthquake Evacuation Simulation",
          description: "Practice the proper evacuation procedures during an earthquake",
          scenario: "You are in a classroom when an earthquake strikes. Follow the correct steps to ensure your safety.",
          steps: [
            {
              id: 1,
              title: "Drop, Cover, and Hold On",
              description: "Immediately drop to the ground, take cover under a sturdy desk or table, and hold on until the shaking stops.",
              action: "Click on the desk to take cover",
              correct: true
            },
            {
              id: 2,
              title: "Stay Indoors",
              description: "Do not run outside during the earthquake. Stay where you are until the shaking stops.",
              action: "Stay in your current position",
              correct: true
            },
            {
              id: 3,
              title: "Evacuate After Shaking Stops",
              description: "Once the shaking stops, evacuate the building using the nearest exit.",
              action: "Move to the exit door",
              correct: true
            }
          ],
          duration: 300 // 5 minutes in seconds
        };
        
        setSimulation(mockSimulation);
      } catch (err) {
        setError('Failed to load simulation');
        console.error('Error fetching simulation:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSimulation();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-12 w-12 text-red-500 mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Simulation</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => navigate(`/learning/${id}`)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Module
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/learning/${id}`)}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Module
        </button>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{simulation.title}</h1>
          <p className="text-gray-600 mb-4">{simulation.description}</p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Scenario:</h3>
            <p className="text-blue-800">{simulation.scenario}</p>
          </div>
        </div>
      </div>

      <SimulationPlayer 
        simulation={simulation}
        onComplete={(score, timeTaken) => {
          console.log('Simulation completed:', { score, timeTaken });
          // Handle simulation completion
          navigate(`/learning/${id}`, { 
            state: { 
              simulationCompleted: true, 
              score, 
              timeTaken 
            } 
          });
        }}
      />
    </div>
  );
};

export default Simulation;
