import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Paper, TextInput, Button, Title, Stack } from '@mantine/core'
import { api } from '../api/client'
import { notifications } from '@mantine/notifications'

export default function CreateContainerPage() {
  const { projectId } = useParams()
  const [githubRepo, setGithubRepo] = useState('')
  const [githubBranch, setGithubBranch] = useState('main')
  const [dockerImageName, setDockerImageName] = useState('')
  const [portainerWebhook, setPortainerWebhook] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/containers', {
        projectId,
        githubRepo,
        githubBranch,
        dockerImageName,
        portainerWebhook,
      })
      notifications.show({
        title: 'Success',
        message: 'Container created',
        color: 'green',
      })
      navigate(`/containers/${res.data.id}`)
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to create container',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container size={600} my={40}>
      <Title mb="xl">Create Container</Title>
      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={handleSubmit}>
          <Stack>
            <TextInput
              label="GitHub Repository"
              placeholder="owner/repo or https://github.com/owner/repo"
              required
              value={githubRepo}
              onChange={(e) => setGithubRepo(e.target.value)}
            />
            <TextInput
              label="Branch"
              placeholder="main"
              value={githubBranch}
              onChange={(e) => setGithubBranch(e.target.value)}
            />
            <TextInput
              label="Docker Image Name"
              placeholder="myapp:latest"
              required
              value={dockerImageName}
              onChange={(e) => setDockerImageName(e.target.value)}
            />
            <TextInput
              label="Portainer Webhook URL"
              placeholder="https://portainer.example.com/api/webhooks/xxx"
              required
              value={portainerWebhook}
              onChange={(e) => setPortainerWebhook(e.target.value)}
            />
            <Button type="submit" fullWidth loading={loading}>
              Create
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

