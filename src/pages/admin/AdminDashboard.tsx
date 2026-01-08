import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, FileText, Calendar } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    {
      title: "Total Alumni",
      value: "0",
      icon: <Users className="w-8 h-8 text-primary" />,
      change: "+0%"
    },
    {
      title: "Total Revenue",
      value: "Rp 0",
      icon: <DollarSign className="w-8 h-8 text-green-500" />,
      change: "+0%"
    },
    {
      title: "Posts Published",
      value: "0",
      icon: <FileText className="w-8 h-8 text-blue-500" />,
      change: "+0%"
    },
    {
      title: "Upcoming Events",
      value: "0",
      icon: <Calendar className="w-8 h-8 text-purple-500" />,
      change: "+0%"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          Welcome to IKASMAK Admin Panel
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card 
            key={index}
            className="bg-background/40 backdrop-blur-xl border-border/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-background/40 backdrop-blur-xl border-border/50">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No recent activity to display
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
