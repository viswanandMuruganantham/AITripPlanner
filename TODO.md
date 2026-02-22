# TODO for Driver Panel Ride History and Earnings Updates

## Backend Changes (DriverController.java)
- [x] Add new endpoint `/api/drivers/rides/history` to fetch list of completed rides for the authenticated driver
- [x] Modify `completeRide` method to add extra 50 rupees to driver's totalEarnings for each completed ride
- [x] Add new endpoint `/api/drivers/withdraw` to handle withdrawal by setting driver's totalEarnings to 0

## Frontend Changes (DriverPanel.jsx)
- [x] Add `rideHistory` state to store list of completed rides
- [x] Update `fetchData` function to include call to fetch ride history from new backend endpoint
- [x] Update Ride History section to display list of completed rides (ride ID, pickup, dropoff, fare)
- [x] Add "Withdraw" button in Earnings section that calls withdrawal endpoint and updates earnings state to 0

## Followup
- [ ] User to test the changes by running the app
