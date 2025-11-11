import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, Users, CheckCircle2 } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

interface Candidate {
  id: string;
  name: string;
  vote_count: number;
}

interface Election {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  is_public: boolean;
  creator_id: string;
  profiles: {
    full_name: string;
  };
}

const ElectionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [election, setElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });
  }, [navigate]);

  useEffect(() => {
    if (session && id) {
      fetchElectionData();
    }
  }, [session, id]);

  const fetchElectionData = async () => {
    try {
      // Fetch election
      const { data: electionData, error: electionError } = await supabase
        .from("elections")
        .select(`
          *,
          profiles(full_name)
        `)
        .eq("id", id)
        .single();

      if (electionError) throw electionError;
      setElection(electionData);

      // Fetch candidates
      const { data: candidatesData, error: candidatesError } = await supabase
        .from("candidates")
        .select("*")
        .eq("election_id", id)
        .order("vote_count", { ascending: false });

      if (candidatesError) throw candidatesError;
      setCandidates(candidatesData || []);

      // Check if user has voted
      if (session?.user) {
        const { data: voteData } = await supabase
          .from("votes")
          .select("id")
          .eq("election_id", id)
          .eq("voter_id", session.user.id)
          .single();

        setHasVoted(!!voteData);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load election data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (candidateId: string) => {
    if (!session?.user || hasVoted) return;

    setVoting(true);
    try {
      const { error } = await supabase.from("votes").insert({
        election_id: id!,
        voter_id: session.user.id,
        candidate_id: candidateId,
      });

      if (error) throw error;

      toast({
        title: "Vote cast successfully!",
        description: "Your vote has been recorded.",
        variant: "default",
      });

      setHasVoted(true);
      fetchElectionData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setVoting(false);
    }
  };

  const getElectionStatus = () => {
    if (!election) return null;
    const now = new Date();
    const start = new Date(election.start_time);
    const end = new Date(election.end_time);

    if (now < start) return { label: "Upcoming", variant: "secondary" as const, canVote: false };
    if (now > end) return { label: "Ended", variant: "destructive" as const, canVote: false };
    return { label: "Active", variant: "default" as const, canVote: true };
  };

  const getTotalVotes = () => candidates.reduce((sum, c) => sum + c.vote_count, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Election not found</p>
      </div>
    );
  }

  const status = getElectionStatus();
  const totalVotes = getTotalVotes();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary py-8 px-4">
      <div className="container max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate("/elections")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Elections
        </Button>

        <Card className="shadow-large mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-3xl mb-2">{election.title}</CardTitle>
                <CardDescription className="text-base">
                  {election.description || "No description provided"}
                </CardDescription>
              </div>
              <Badge variant={status?.variant}>{status?.label}</Badge>
            </div>
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(election.start_time).toLocaleString()} -{" "}
                  {new Date(election.end_time).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>By {election.profiles.full_name}</span>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">
            {hasVoted || !status?.canVote ? "Results" : "Cast Your Vote"}
          </h2>
          <div className="space-y-4">
            {candidates.map((candidate) => {
              const percentage = totalVotes > 0 ? (candidate.vote_count / totalVotes) * 100 : 0;
              const canVote = status?.canVote && !hasVoted && !voting;

              return (
                <Card
                  key={candidate.id}
                  className={`transition-all duration-300 ${
                    canVote ? "cursor-pointer hover:shadow-medium hover:border-primary" : ""
                  }`}
                  onClick={() => canVote && handleVote(candidate.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xl font-semibold">{candidate.name}</h3>
                      {hasVoted || !status?.canVote ? (
                        <Badge variant="outline">{candidate.vote_count} votes</Badge>
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    {(hasVoted || !status?.canVote) && (
                      <div className="space-y-2">
                        <Progress value={percentage} className="h-2" />
                        <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {hasVoted && (
          <Card className="bg-success/10 border-success">
            <CardContent className="py-4 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-success" />
              <p className="text-success font-medium">You have already voted in this election</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ElectionDetail;
