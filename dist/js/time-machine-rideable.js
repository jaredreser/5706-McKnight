// Adapt the remembered cart to the same child riding, collision and safe-exit
// controller as the bicycle. The clock's time-travel action remains separate.
export function createTimeMachineRideable(machine){
  return {
    id:'driveway-time-machine',kind:'time-machine',name:'Time Machine',
    rideLabel:'Drive Time Machine',dismountLabel:'Get out of Time Machine',
    seatedEyeHeight:machine.seatedEyeHeight,cameraZ:0,wheelbase:machine.wheelbase,
    wheels:[],home:{...machine.getPose()},
    get group(){return machine.group;},
    get bounds(){return machine.bounds;},
    get localBounds(){return machine.localBounds;},
    get colliders(){return machine.colliders;},
    isAvailable:year=>Number(year)===1987&&machine.isAvailable(year),
    setRiding:on=>machine.setRiding(on),
    // The rider's positive steering input turns right; local -Z forks need
    // a negative Y rotation to point in that same direction.
    updatePose:pose=>machine.setPose({...pose,steering:-(pose.steering||0)}),
  };
}
