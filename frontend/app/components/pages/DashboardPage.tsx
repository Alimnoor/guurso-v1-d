import Card  from "@/app/components/ui/tools/Card"
import { div } from "framer-motion/client"
export default function DashboardPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">   

    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    <Card title="Total Users" description="Registered in last 30 days">
      <p className="text-3xl font-bold text-pink-600">1,203</p>
    </Card>
    </div>

  )

}
