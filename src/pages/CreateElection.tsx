import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, X } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const CreateElection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<string[]>(["", ""]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });
  }, [navigate]);

  const addCandidate = () => {
    setCandidates([...candidates, ""]);
  };

  const removeCandidate = (index: number) => {
    if (candidates.length > 2) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  };

  const updateCandidate = (index: number, value: string) => {
    const newCandidates = [...candidates];
    newCandidates[index] = value;
    setCandidates(newCandidates);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) return;

    // Validation
    const validCandidates = candidates.filter((c) => c.trim() !== "");
    if (validCandidates.length < 2) {
      toast({
        title: "Error",
        description: "Please add at least 2 candidates",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Create election
      const { data: election, error: electionError } = await supabase
        .from("elections")
        .insert({
          title: formData.title,
          description: formData.description,
          start_time: new Date(formData.startTime).toISOString(),
          end_time: new Date(formData.endTime).toISOString(),
          creator_id: session.user.id,
          is_public: true,
        })
        .select()
        .single();

      if (electionError) throw electionError;

      // Create candidates
      const candidatesData = validCandidates.map((name) => ({
        election_id: election.id,
        name: name.trim(),
      }));

      const { error: candidatesError } = await supabase
        .from("candidates")
        .insert(candidatesData);

      if (candidatesError) throw candidatesError;

      toast({
        title: "Success!",
        description: "Election created successfully",
      });
      navigate(`/election/${election.id}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary py-8 px-4">
      <div className="container max-w-2xl mx-auto">
        <Button variant="ghost" onClick={() => navigate("/elections")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>

        <Card className="shadow-large">
          <CardHeader>
            <CardTitle className="text-3xl">Create Election</CardTitle>
            <CardDescription>Set up a new election with candidates</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Election Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Class President Election 2025"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the election..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Candidates</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addCandidate}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Candidate
                  </Button>
                </div>
                {candidates.map((candidate, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Candidate ${index + 1}`}
                      value={candidate}
                      onChange={(e) => updateCandidate(index, e.target.value)}
                      required
                    />
                    {candidates.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCandidate(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Creating..." : "Create Election"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateElection;
