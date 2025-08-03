
export const isAdmin = (req, res, next) => {
   if (req.user && req.user.role === 'Admin') {
      return next();
   } else {
      return res.status(403).json({ message: 'Access denied. Admins only!' });
   }
}


export const isSupervisor = (req, res, next) => {
   if (req.user && req.user.role === 'Supervisor') {
      return next();
   } else {
      return res.status(403).json({ message: 'Access denied. Supervisor only!' });
   }
}


export const isSupervisorORAdmin = (req, res, next) => {
   if (!['Admin', 'Supervisor'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Supervisor/Admin access required!' });
   }
   return next();
};


export const isRegularUser = (req, res, next) => {
   if (req.user.role === 'Gardener' || req.user.role === 'Homeowner') {
      return next();
   }
   return res.status(403).json({ message: 'Regular User access required!' });
};


export const isRegularUserORAdmin = (req, res, next) => {
   console.log(req.user.role);

   if (req.user.role === 'Admin' || req.user.role === 'Gardener' || req.user.role === 'Homeowner') {
      return next();
   }
   return res.status(403).json({ message: 'Regular/Admin access required!' });

   // if (!['Admin', 'Gardener', 'Homeowner'].includes(req.user.role)) {
   //    return res.status(403).json({ message: 'Regular/Admin access required!' });
   // }
   // return next();
};