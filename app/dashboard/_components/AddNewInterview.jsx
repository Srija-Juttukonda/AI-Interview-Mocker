"use client"
import { Button } from '@/components/ui/button'
import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { chatSession } from '@/utils/GeminiAIModal'
import { LoaderCircle } from 'lucide-react'
import { MockInterview } from '@/utils/schema'
import { v4 as uuidv4 } from 'uuid';
import { useUser } from '@clerk/nextjs'
import { db } from '@/utils/db'
import moment from 'moment'
import { useRouter } from 'next/navigation'

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false)
  const [jobPosition,setJobPosition] = useState();
  const [jobDesc,setJobDesc] = useState();
  const [jobExperience,setJobExperience] = useState();
  const[loading,setLoading]=useState(false);
  const [jsonResponse,setjsonResponse]=useState([]);
  const router=useRouter();
  const {user}=useUser();
  
  const onSubmit=async(e)=>{
    try {
        setLoading(true)
        e.preventDefault()
        
        console.log("Form data:", {jobPosition, jobDesc, jobExperience});
        console.log("User:", user?.primaryEmailAddress?.emailAddress);
        
        const InputPromt="Job Position: "+jobPosition+", Job Description: "+jobDesc+", Years of Experience: "+jobExperience+", Depends on this information please give me "+process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT+" Interview question with Answered in Json Format, Give Question and Answered as field in JSON"
        
        console.log("Sending prompt to AI...");
        const result = await chatSession.sendMessage(InputPromt);
        const MockJsonResp = (result.response.text()).replace('```json','').replace('```','')
        
        console.log("AI Response received:", MockJsonResp);
        console.log("Parsed JSON:", JSON.parse(MockJsonResp));
        
        setjsonResponse(MockJsonResp);
        
        if(MockJsonResp) {
          console.log("Inserting into database...");
          
          const mockId = uuidv4();
          console.log("Generated mockId:", mockId);
          
          const resp = await db.insert(MockInterview)
          .values({
            mockId: mockId,
            jsonMockResp: MockJsonResp,
            jobPosition: jobPosition,
            jobDesc: jobDesc,
            jobExperience: jobExperience,
            createdBy: user?.primaryEmailAddress?.emailAddress,
            createdAt: moment().format('DD-MM-yyyy')
          }).returning({mockId: MockInterview.mockId})

          console.log("Database insertion response:", resp);
          console.log("Response length:", resp?.length);
          console.log("First item mockId:", resp[0]?.mockId);
          
          if(resp && resp.length > 0) {
            console.log("Success! Navigating to:", '/dashboard/interview/'+resp[0]?.mockId);
            setOpenDialog(false);
            router.push('/dashboard/interview/'+resp[0]?.mockId)
          } else {
            console.log("ERROR: No response from database insertion");
          }
        } else {
          console.log("ERROR: No MockJsonResp received from AI");
        }
    } catch (error) {
        console.error("Error in onSubmit:", error);
    } finally {
        setLoading(false);
    }
  }
  
  return (
    <div>
      <div 
        className='p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all'
        onClick={() => setOpenDialog(true)}
      >
        <h2 className='font-bold text-lg text-center'>+ Add New</h2>
      </div>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>Tell us more about Job you are interviewing</DialogTitle>
            <DialogDescription>
              <form onSubmit={onSubmit}>
              <div>
                <h2 className='font-bold text-2xl'></h2>
                <h2>Add Details about your job position/role, Job description and years of experience</h2>
                <div className='mt-7 my-3'>
                    <label>Job Role/Job Position</label>
                    <Input placeholder='Ex. Full Stack Developer' required
                    onChange={(event)=>setJobPosition(event.target.value)}
                    />
                </div>
                <div className='my-3'>
                    <label>Job Description/ Tech Stack (In Short)</label>
                    <Textarea placeholder='Ex. React, Angular, NodeJs, MySql etc.' required
                    onChange={(event)=>setJobDesc(event.target.value)}
                    />
                </div>
                <div className='my-3'>
                    <label>Years of experience</label>
                    <Input placeholder='Ex.5' type="number" max="50" required
                    onChange={(event)=>setJobExperience(event.target.value)}
                    />
                </div>
              </div>
              <div className='flex gap-5 justify-end'>
                     <Button type="button" variant='ghost' onClick={()=>setOpenDialog(false)}>Cancel</Button>
                     <Button type="submit" disabled={loading}>
                      {loading?
                      <>
                      <LoaderCircle className='animate-spin'/> Generating from AI
                      </>:'Start Interview'
                      }
                      </Button>
              </div>
              </form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AddNewInterview