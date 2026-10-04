import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Paper, TextInput, PasswordInput, Button, Title, Stack, Alert } from '@mantine/core'
import { api } from '../api/client'
import { notifications } from '@mantine/notifications'

export default function SetupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkSetupStatus()
  }, [])

  const checkSetupStatus = async () => {
    try {
      const res = await api.get('/setup/status')
      if (!res.data.setupRequired) {
        navigate('/login')
      }
    } catch (error) {
      console.error('Failed to check setup status:', error)
    } finally {
      setChecking(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      notifications.show({
        title: 'Error',
        message: 'Passwords do not match',
        color: 'red',
      })
      return
    }

    setLoading(true)
    try {
      const res = await api.post('/setup/first-admin', { email, password })
      notifications.show({
        title: 'Success',
        message: 'Admin user created successfully! You can now login.',
        color: 'green',
      })
      navigate('/login')
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to create admin user',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <Container size={420} my={40}>
        <Title ta="center">Checking setup status...</Title>
      </Container>
    )
  }

  return (
    <Container size={420} my={40}>
      <Title ta="center">Deployer Setup</Title>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <Alert color="blue" mb="md">
          Welcome! This is the first time setup. Please create an administrator account.
        </Alert>
        <form onSubmit={handleSubmit}>
          <Stack>
            <TextInput
              label="Email"
              placeholder="admin@localzet.com"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordInput
              label="Password"
              placeholder="Your password (min 6 characters)"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="Confirm your password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" fullWidth loading={loading}>
              Create Admin Account
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}


