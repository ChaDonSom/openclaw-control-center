# OpenClaw Control Center

A comprehensive web dashboard for monitoring and managing your OpenClaw instance in real-time.

## Features

### 🎯 **Command Center - All Tasks**
- **Cron Jobs**: View all scheduled tasks, their status, schedules, and last run times
- **Heartbeat Tasks**: Monitor active sessions and their token usage
- **Recent Actions**: Track the latest tool executions and system events
- **Statistics**: Real-time metrics including success rates, active tasks, and daily completions
- **Auto-refresh**: Updates every 30 seconds

### 🔍 **Memory Search**
- **Full-text search**: Search through your OpenClaw memory files
- **Quick filters**: Pre-configured searches for Tasks, Projects, Decisions, and Meetings
- **Context preview**: See matching lines and file locations
- **Results ranking**: Most relevant and recent memories first

### 📅 **Scheduled Tasks Calendar**
- **Monthly view**: Navigate through months to see task distribution
- **Visual indicators**: Days with scheduled tasks are highlighted
- **Upcoming tasks**: Detailed list of pending scheduled activities
- **Task details**: Type, schedule, and next run information

## Getting Started

### Installation
```bash
cd ~/clawd-control-center
npm install
```

### Running the Dashboard
```bash
npm start
# or for development with auto-restart
npm run dev
```

### Access
Open your browser to: **http://localhost:3001**

## Technical Details

### Data Sources
- **Cron Jobs**: `openclaw cron list --json`
- **Sessions**: `openclaw sessions list --json`
- **Memory**: Searches `~/clawd/memory/` directory
- **Audit Log**: Reads `~/clawd/audit.log` for recent actions
- **System Status**: `openclaw status --all`

### Architecture
- **Backend**: Node.js Express server
- **Frontend**: Vanilla JavaScript with Tailwind CSS
- **API**: RESTful endpoints for real-time data
- **Auto-refresh**: Client-side polling every 30 seconds

### API Endpoints
- `GET /api/cron-jobs` - All configured cron jobs
- `GET /api/sessions` - Active OpenClaw sessions
- `GET /api/recent-actions` - Recent tool executions
- `POST /api/memory-search` - Search memory files
- `GET /api/scheduled-tasks` - Calendar data
- `GET /api/status` - System health check

## Features Breakdown

### Command Center
- **Task Categories**: Organized by type (Cron, Sessions, Actions)
- **Status Indicators**: Visual badges for active/inactive states
- **Performance Metrics**: Success rates and completion statistics
- **Real-time Updates**: Automatic data refresh

### Memory Search
- **Pattern Matching**: Case-insensitive search across all memory files
- **Context Extraction**: Shows surrounding text for relevance
- **File Metadata**: Last modified and file path information
- **Quick Categories**: One-click searches for common topics

### Calendar Integration
- **Monthly Navigation**: Previous/next month controls
- **Task Visualization**: Color-coded days with activities
- **Upcoming List**: Chronological view of pending tasks
- **Task Types**: Visual distinction between cron jobs and scheduled tasks

## Security Considerations

- **Local Only**: Runs on localhost by default
- **No External APIs**: All data comes from your OpenClaw instance
- **Read-Only**: Dashboard doesn't modify any OpenClaw settings
- **Memory Access**: Only searches local memory files

## Customization

### Adding New Data Sources
Edit `server.js` to add additional API endpoints for:
- Custom metrics
- Additional log sources
- External integrations

### UI Modifications
- **Styling**: Tailwind CSS classes in `index.html`
- **Layout**: HTML structure in the main container
- **Interactions**: JavaScript functions in `<script>` section

## Troubleshooting

### Port Conflicts
If port 3001 is occupied, modify `server.js`:
```javascript
const PORT = 3002; // or another available port
```

### Missing Data
If certain sections show "No data":
1. Check OpenClaw CLI is working
2. Verify cron jobs are configured
3. Ensure memory directory exists
4. Check audit log permissions

### Performance Issues
- **Large Memory**: Search may be slow with extensive memory files
- **Frequent Refresh**: Increase interval from 30 seconds
- **Browser Resources**: Dashboard is lightweight but uses real-time updates

## Future Enhancements

### Planned Features
- **Task Management**: Create/edit/disable cron jobs from UI
- **Memory Export**: Download search results
- **Alerting**: Webhook notifications for task failures
- **Historical Analytics**: Longer-term trend analysis
- **Mobile View**: Responsive design improvements

### Integration Opportunities
- **OpenClaw Web**: Native integration when available
- **External Calendars**: Sync with Google Calendar/iCal
- **Notification Systems**: Slack/Discord alerts
- **Database Analytics**: Query performance metrics

## Support

For issues or questions:
1. Check the terminal output from the server
2. Verify OpenClaw CLI functionality
3. Test individual API endpoints directly
4. Review browser console for JavaScript errors

---

**Built with ❤️ for OpenClaw users who want complete visibility into their AI assistant's activities.**