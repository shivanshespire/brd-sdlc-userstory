import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Download, FileText, Printer, ChevronDown } from "lucide-react"
import api from "../lib/axios"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import ReactMarkdown from "react-markdown"
import toast from "react-hot-toast"

export default function UserStoriesOutput() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const [stories, setStories] = useState<any[]>([])
  const [activeStory, setActiveStory] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchUserStories()
    }
  }, [id])

  const fetchUserStories = async () => {
    try {
      const { data } = await api.get(`/user-stories/${id}`)
      setStories(data)
      if (data.length > 0) {
        setActiveStory(data[0]) 
      }
    } catch (error) {
      toast.error("Failed to load User Stories")
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadWord = () => {
    if (!activeStory) return;
    
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>User Stories & Task Breakdown</title></head><body>`;
    const footer = `</body></html>`;
    
    const content = `
      <h1>User Stories & Task Breakdown</h1>
      <p><strong>Project ID:</strong> ${id}</p>
      <hr />
      <pre style="font-family: inherit; white-space: pre-wrap;">${activeStory.content}</pre>
    `
  
    const blob = new Blob(['\ufeff', header + content + footer], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `UserStories_${id}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="p-12 text-center text-muted-foreground animate-pulse">Loading User Stories...</div>
  }

  if (stories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[60vh]">
        <FileText className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
        <h2 className="text-2xl font-bold tracking-tight mb-2">No User Stories Available</h2>
        <p className="text-muted-foreground mb-6">
          You need to generate User Stories from the BRD page first.
        </p>
        <Button onClick={() => navigate(`/brd/${id}`)}>Go back to BRD</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/brd/${id}`)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-3xl font-bold tracking-tight">User Stories Viewer</h2>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <select 
              className="appearance-none bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md py-2 pl-4 pr-10 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary h-10"
              value={activeStory?._id || ""}
              onChange={(e) => {
                const ver = stories.find(v => v._id === e.target.value)
                if (ver) {
                  setActiveStory(ver)
                }
              }}
            >
              {stories.map((v, i) => (
                <option key={v._id} value={v._id}>
                  Generation {stories.length - i} - {new Date(v.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>

          <Button variant="outline" className="gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button className="gap-2" onClick={handleDownloadWord}>
            <Download className="h-4 w-4" />
            Export Word
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border shadow-md">
        <div className="bg-primary/5 border-b p-8 pb-4 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-serif font-bold text-slate-900 dark:text-slate-100 mb-2">User Stories & Task Breakdown</h1>
            <p className="text-xl text-muted-foreground">Project: {id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-500">AGILE ASSETS</p>
            <p className="text-sm text-muted-foreground mt-1 text-primary font-medium">
              ID: {activeStory?._id?.substring(0, 8)}
            </p>
            <p className="text-sm text-muted-foreground">
              Generated: {new Date(activeStory?.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <CardContent className="p-10 space-y-10 bg-white dark:bg-slate-950 font-serif leading-relaxed text-slate-800 dark:text-slate-300">
          <div className="markdown-body [&>h1]:text-2xl [&>h1]:font-bold [&>h1]:text-primary [&>h1]:mb-6 [&>h1]:border-b [&>h1]:pb-2 [&>h1]:font-sans [&>h1]:uppercase [&>h1]:tracking-wide
                          [&>h2]:text-xl [&>h2]:font-bold [&>h2]:text-primary [&>h2]:mb-4 [&>h2]:mt-8 [&>h2]:border-b [&>h2]:pb-2 [&>h2]:font-sans [&>h2]:uppercase [&>h2]:tracking-wide 
                          [&>h3]:text-lg [&>h3]:font-bold [&>h3]:text-indigo-600 [&>h3]:dark:text-indigo-400 [&>h3]:mt-8 [&>h3]:mb-4 
                          [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-2 [&>ul]:mb-6
                          [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:space-y-3 [&>ol]:mb-6
                          [&>p]:mb-4 [&>strong]:font-bold [&>table]:w-full [&>table]:border-collapse [&>table]:mb-6
                          [&>table>thead]:bg-muted [&>table>thead>tr>th]:p-3 [&>table>thead>tr>th]:text-left [&>table>thead>tr>th]:font-medium
                          [&>table>tbody>tr>td]:p-3 [&>table>tbody>tr>td]:border-b">
            {activeStory && (
              <ReactMarkdown>{activeStory.content}</ReactMarkdown>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
